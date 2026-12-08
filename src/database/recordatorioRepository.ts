import type { SQLiteDatabase } from 'expo-sqlite';
import {
  calcularProximaFecha,
  NuevoRecordatorio,
  Recordatorio,
  RecordatorioConPlanta,
  RecordatorioRemoto,
} from '../models/recordatorios';
import { ItemColaRecordatorio, Operacion } from '../models/sincronizacion';
import { obtenerDb } from './database';

// Fila tal como está guardada en SQLite, los booleanos son 0 o 1
export interface FilaRecordatorio {
  uuid: string;
  uuid_planta: string;
  id_usuario: number;
  id_tipo_cuidado: number;
  frecuencia_dias: number;
  activo: number;
  fecha_creacion: string;
  en_servidor: number;
  tipo: string;
  ultima_fecha: string | null;
  pendiente: number;
}

// ultima fecha fecha del último cuidado válido, no eliminado de ese tipo en esa planta
const SELECT_RECORDATORIO = `
  SELECT r.*,
         COALESCE(t.nombre, 'OTRO') AS tipo,
         (SELECT MAX(c.fecha_cuidado) FROM cuidados c
           WHERE c.uuid_planta = r.uuid_planta
             AND c.id_tipo_cuidado = r.id_tipo_cuidado
             AND c.activo = 1) AS ultima_fecha,
         EXISTS(SELECT 1 FROM cola_recordatorios q WHERE q.uuid_recordatorio = r.uuid) AS pendiente
  FROM recordatorios r
  LEFT JOIN tipos_cuidado t ON t.id_tipo_cuidado = r.id_tipo_cuidado`;

// Convierte la fila de SQLite en el objeto que usa la app, aquí se calcula la próxima fecha
export function aRecordatorio(fila: FilaRecordatorio): Recordatorio {
  return {
    uuid: fila.uuid,
    uuid_planta: fila.uuid_planta,
    id_usuario: fila.id_usuario,
    id_tipo_cuidado: fila.id_tipo_cuidado,
    tipo: fila.tipo,
    frecuencia_dias: fila.frecuencia_dias,
    activo: fila.activo === 1,
    fecha_creacion: fila.fecha_creacion,
    ultima_fecha: fila.ultima_fecha,
    proxima_fecha: calcularProximaFecha(fila.ultima_fecha, fila.fecha_creacion, fila.frecuencia_dias),
    pendiente: fila.pendiente === 1,
  };
}

async function encolar(db: SQLiteDatabase, idUsuario: number, uuid: string, operacion: Operacion) {
  await db.runAsync(
    'INSERT INTO cola_recordatorios (id_usuario, uuid_recordatorio, operacion, fecha) VALUES (?, ?, ?, ?)',
    [idUsuario, uuid, operacion, new Date().toISOString()]
  );
}

// CONSULTAS

// Solo recordatorios de plantas del usuario, y de plantas que no se han eliminado
export async function listarPorPlanta(uuidPlanta: string, idUsuario: number): Promise<Recordatorio[]> {
  const db = await obtenerDb();
  const filas = await db.getAllAsync<FilaRecordatorio>(
    `${SELECT_RECORDATORIO}
     WHERE r.uuid_planta = ? AND r.id_usuario = ?
     ORDER BY r.rowid`,
    [uuidPlanta, idUsuario]
  );
  return filas.map(aRecordatorio);
}

export async function obtener(uuid: string, idUsuario: number): Promise<Recordatorio | null> {
  const db = await obtenerDb();
  const fila = await db.getFirstAsync<FilaRecordatorio>(
    `${SELECT_RECORDATORIO} WHERE r.uuid = ? AND r.id_usuario = ?`,
    [uuid, idUsuario]
  );
  return fila ? aRecordatorio(fila) : null;
}

// Para la sincronización
export async function obtenerFila(uuid: string): Promise<FilaRecordatorio | null> {
  const db = await obtenerDb();
  return db.getFirstAsync<FilaRecordatorio>(`${SELECT_RECORDATORIO} WHERE r.uuid = ?`, [uuid]);
}

// Ya existe un recordatorio de ese cuidado para esa planta, evita duplicados
export async function existe(uuidPlanta: string, idTipoCuidado: number, idUsuario: number): Promise<boolean> {
  const db = await obtenerDb();
  const fila = await db.getFirstAsync<{ total: number }>(
    `SELECT COUNT(*) AS total FROM recordatorios
     WHERE uuid_planta = ? AND id_tipo_cuidado = ? AND id_usuario = ?`,
    [uuidPlanta, idTipoCuidado, idUsuario]
  );
  return !!fila && fila.total > 0;
}

// Recordatorio ACTIVO junto con el nombre de su planta, para programar las notificaciones
export interface RecordatorioParaAvisar {
  proxima_fecha: string;
  tipo: string;
  nombre_planta: string;
  uuid: string;
}

// todos los recordatorios del usuario, activos o no, de plantas que no están eliminadas
export async function listarTodos(idUsuario: number): Promise<RecordatorioConPlanta[]> {
  const db = await obtenerDb();
  const filas = await db.getAllAsync<FilaRecordatorio & { nombre_planta: string }>(
    `SELECT x.*, p.nombre AS nombre_planta
     FROM (${SELECT_RECORDATORIO}) x
     JOIN plantas p ON p.uuid = x.uuid_planta
     WHERE x.id_usuario = ? AND p.activa = 1`,
    [idUsuario]
  );
  return filas.map((f) => ({ ...aRecordatorio(f), nombre_planta: f.nombre_planta }));
}

export async function listarParaAvisar(idUsuario: number): Promise<RecordatorioParaAvisar[]> {
  const db = await obtenerDb();
  const filas = await db.getAllAsync<FilaRecordatorio & { nombre_planta: string }>(
    `SELECT x.*, p.nombre AS nombre_planta
     FROM (${SELECT_RECORDATORIO}) x
     JOIN plantas p ON p.uuid = x.uuid_planta
     WHERE x.id_usuario = ? AND x.activo = 1 AND p.activa = 1`,
    [idUsuario]
  );
  return filas.map((f) => ({
    uuid: f.uuid,
    tipo: f.tipo,
    nombre_planta: f.nombre_planta,
    proxima_fecha: aRecordatorio(f).proxima_fecha,
  }));
}

// ESCRITURA LOCAL
// Cada cambio se guarda en la tabla Y en la cola, en una sola transacción

export async function insertar(r: NuevoRecordatorio): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO recordatorios
         (uuid, uuid_planta, id_usuario, id_tipo_cuidado, frecuencia_dias, activo, fecha_creacion, en_servidor)
       VALUES (?, ?, ?, ?, ?, 1, ?, 0)`,
      [r.uuid, r.uuid_planta, r.id_usuario, r.id_tipo_cuidado, r.frecuencia_dias, r.fecha_creacion]
    );
    await encolar(db, r.id_usuario, r.uuid, 'CREAR');
  });
}

// Sirve para modificar la frecuencia y para activar o desactivar
export async function actualizar(
  uuid: string,
  idUsuario: number,
  cambios: { frecuencia_dias: number; activo: boolean }
): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE recordatorios SET frecuencia_dias = ?, activo = ? WHERE uuid = ? AND id_usuario = ?',
      [cambios.frecuencia_dias, cambios.activo ? 1 : 0, uuid, idUsuario]
    );
    await encolar(db, idUsuario, uuid, 'EDITAR');
  });
}

// COLA DE SINCRONIZACIÓN

export async function obtenerCola(idUsuario: number): Promise<ItemColaRecordatorio[]> {
  const db = await obtenerDb();
  return db.getAllAsync<ItemColaRecordatorio>(
    'SELECT * FROM cola_recordatorios WHERE id_usuario = ? ORDER BY id ASC',
    [idUsuario]
  );
}

export async function quitarDeCola(idItem: number): Promise<void> {
  const db = await obtenerDb();
  await db.runAsync('DELETE FROM cola_recordatorios WHERE id = ?', [idItem]);
}

export async function registrarFallo(idItem: number, mensaje: string): Promise<void> {
  const db = await obtenerDb();
  await db.runAsync(
    'UPDATE cola_recordatorios SET intentos = intentos + 1, ultimo_error = ? WHERE id = ?',
    [mensaje, idItem]
  );
}

export async function contarPendientes(idUsuario: number): Promise<number> {
  const db = await obtenerDb();
  const fila = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM cola_recordatorios WHERE id_usuario = ?',
    [idUsuario]
  );
  return fila ? fila.total : 0;
}

// RESULTADO DE LA SINCRONIZACIÓN

export async function marcarSincronizado(uuid: string): Promise<void> {
  const db = await obtenerDb();
  await db.runAsync('UPDATE recordatorios SET en_servidor = 1 WHERE uuid = ?', [uuid]);
}

// Mezcla en SQLite lo que hay en el servidor
export async function guardarDesdeServidor(idUsuario: number, remotos: RecordatorioRemoto[]): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    const enCola = await db.getAllAsync<{ uuid_recordatorio: string }>(
      'SELECT DISTINCT uuid_recordatorio FROM cola_recordatorios WHERE id_usuario = ?',
      [idUsuario]
    );
    const pendientes = new Set(enCola.map((f) => f.uuid_recordatorio));

    for (const r of remotos) {
      // Si el recordatorio tiene cambios hechos en el celular, esos ganan
      if (pendientes.has(r.uuid)) continue;

      await db.runAsync(
        `INSERT INTO recordatorios
           (uuid, uuid_planta, id_usuario, id_tipo_cuidado, frecuencia_dias, activo, fecha_creacion, en_servidor)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)
         ON CONFLICT(uuid) DO UPDATE SET
           uuid_planta = excluded.uuid_planta,
           id_tipo_cuidado = excluded.id_tipo_cuidado,
           frecuencia_dias = excluded.frecuencia_dias,
           activo = excluded.activo,
           fecha_creacion = excluded.fecha_creacion,
           en_servidor = 1`,
        [r.uuid, r.uuid_planta, idUsuario, r.id_tipo_cuidado, r.frecuencia_dias, r.activo ? 1 : 0, r.fecha_creacion]
      );
    }

    // Si ya estaba en el servidor y ya no aparece en la lista, desapareció desde otro dispositivo
    const uuidsRemotos = new Set(remotos.map((r) => r.uuid));
    const locales = await db.getAllAsync<{ uuid: string }>(
      'SELECT uuid FROM recordatorios WHERE id_usuario = ? AND en_servidor = 1',
      [idUsuario]
    );
    for (const local of locales) {
      if (!uuidsRemotos.has(local.uuid) && !pendientes.has(local.uuid)) {
        await db.runAsync('DELETE FROM recordatorios WHERE uuid = ?', [local.uuid]);
      }
    }
  });
}
