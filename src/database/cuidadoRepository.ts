import type { SQLiteDatabase } from 'expo-sqlite';
import { CambiosCuidado, Cuidado, CuidadoRemoto, NuevoCuidado, TipoCuidado } from '../models/cuidados';
import { ItemColaCuidado, Operacion } from '../models/sincronizacion';
import { obtenerDb } from './database';

// Este archivo maneja la tabla cuidados y la cola de sincronización de cuidados
export interface FilaCuidado {
  uuid: string;
  uuid_planta: string;
  id_usuario: number;
  id_tipo_cuidado: number;
  fecha_cuidado: string;
  descripcion: string | null;
  en_servidor: number;
  activo: number;
  tipo: string;
  pendiente: number;
}

// tipo sale de la tabla tipos cuidado, pendiente el cuidado tiene algo en la cola
const SELECT_CUIDADO = `
  SELECT c.*,
         COALESCE(t.nombre, 'OTRO') AS tipo,
         EXISTS(SELECT 1 FROM cola_cuidados q WHERE q.uuid_cuidado = c.uuid) AS pendiente
  FROM cuidados c
  LEFT JOIN tipos_cuidado t ON t.id_tipo_cuidado = c.id_tipo_cuidado`;

function aCuidado(fila: FilaCuidado): Cuidado {
  return {
    uuid: fila.uuid,
    uuid_planta: fila.uuid_planta,
    id_usuario: fila.id_usuario,
    id_tipo_cuidado: fila.id_tipo_cuidado,
    tipo: fila.tipo,
    fecha_cuidado: fila.fecha_cuidado,
    descripcion: fila.descripcion,
    pendiente: fila.pendiente === 1,
  };
}

// Agrega un elemento a la cola de sincronización de cuidados
async function encolar(db: SQLiteDatabase, idUsuario: number, uuid: string, operacion: Operacion) {
  await db.runAsync(
    'INSERT INTO cola_cuidados (id_usuario, uuid_cuidado, operacion, fecha) VALUES (?, ?, ?, ?)',
    [idUsuario, uuid, operacion, new Date().toISOString()]
  );
}

// TIPOS DE CUIDADO

export async function listarTipos(): Promise<TipoCuidado[]> {
  const db = await obtenerDb();
  return db.getAllAsync<TipoCuidado>(
    'SELECT id_tipo_cuidado AS id, nombre FROM tipos_cuidado ORDER BY id_tipo_cuidado'
  );
}

// Actualiza los tipos con lo que mandó el servidor
export async function guardarTipos(tipos: TipoCuidado[]): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    for (const tipo of tipos) {
      await db.runAsync(
        `INSERT INTO tipos_cuidado (id_tipo_cuidado, nombre) VALUES (?, ?)
         ON CONFLICT(id_tipo_cuidado) DO UPDATE SET nombre = excluded.nombre`,
        [tipo.id, tipo.nombre]
      );
    }
  });
}

// CRUD LOCAL
// Cada cambio se guarda en la tabla cuidados Y en la cola, en una sola transacción
// o se guardan las dos cosas, o ninguna

// Historial de una planta, del más reciente al más antiguo, los eliminados no salen
export async function listarPorPlanta(uuidPlanta: string, idUsuario: number): Promise<Cuidado[]> {
  const db = await obtenerDb();
  const filas = await db.getAllAsync<FilaCuidado>(
    `${SELECT_CUIDADO}
     WHERE c.uuid_planta = ? AND c.id_usuario = ? AND c.activo = 1
     ORDER BY c.fecha_cuidado DESC, c.rowid DESC`,
    [uuidPlanta, idUsuario]
  );
  return filas.map(aCuidado);
}

export async function obtener(uuid: string, idUsuario: number): Promise<Cuidado | null> {
  const db = await obtenerDb();
  const fila = await db.getFirstAsync<FilaCuidado>(
    `${SELECT_CUIDADO} WHERE c.uuid = ? AND c.id_usuario = ? AND c.activo = 1`,
    [uuid, idUsuario]
  );
  return fila ? aCuidado(fila) : null;
}

// Para la sincronización, regresa la fila completa, incluso si está marcada como eliminada
export async function obtenerFila(uuid: string): Promise<FilaCuidado | null> {
  const db = await obtenerDb();
  return db.getFirstAsync<FilaCuidado>(`${SELECT_CUIDADO} WHERE c.uuid = ?`, [uuid]);
}

export async function insertar(cuidado: NuevoCuidado): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO cuidados
         (uuid, uuid_planta, id_usuario, id_tipo_cuidado, fecha_cuidado, descripcion, en_servidor, activo)
       VALUES (?, ?, ?, ?, ?, ?, 0, 1)`,
      [
        cuidado.uuid,
        cuidado.uuid_planta,
        cuidado.id_usuario,
        cuidado.id_tipo_cuidado,
        cuidado.fecha_cuidado,
        cuidado.descripcion,
      ]
    );
    await encolar(db, cuidado.id_usuario, cuidado.uuid, 'CREAR');
  });
}

export async function actualizar(uuid: string, idUsuario: number, cambios: CambiosCuidado): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE cuidados
       SET id_tipo_cuidado = ?, fecha_cuidado = ?, descripcion = ?
       WHERE uuid = ? AND id_usuario = ?`,
      [cambios.id_tipo_cuidado, cambios.fecha_cuidado, cambios.descripcion, uuid, idUsuario]
    );
    await encolar(db, idUsuario, uuid, 'EDITAR');
  });
}

export async function eliminar(uuid: string, idUsuario: number): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    const fila = await db.getFirstAsync<{ en_servidor: number }>(
      'SELECT en_servidor FROM cuidados WHERE uuid = ? AND id_usuario = ?',
      [uuid, idUsuario]
    );
    if (!fila) return;

    // Lo que estaba pendiente de este cuidado ya no tiene sentido
    await db.runAsync('DELETE FROM cola_cuidados WHERE uuid_cuidado = ?', [uuid]);

    if (fila.en_servidor === 0) {
      // Nunca llegó al servidor, basta con borrarlo del celular
      await db.runAsync('DELETE FROM cuidados WHERE uuid = ?', [uuid]);
    } else {
      // Ya existe en el servidor, se oculta y se avisa en la próxima sincronización
      await db.runAsync('UPDATE cuidados SET activo = 0 WHERE uuid = ?', [uuid]);
      await encolar(db, idUsuario, uuid, 'ELIMINAR');
    }
  });
}

export async function borrarDefinitivamente(uuid: string): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM cola_cuidados WHERE uuid_cuidado = ?', [uuid]);
    await db.runAsync('DELETE FROM cuidados WHERE uuid = ?', [uuid]);
  });
}

// COLA DE SINCRONIZACIÓN

export async function obtenerCola(idUsuario: number): Promise<ItemColaCuidado[]> {
  const db = await obtenerDb();
  return db.getAllAsync<ItemColaCuidado>(
    'SELECT * FROM cola_cuidados WHERE id_usuario = ? ORDER BY id ASC',
    [idUsuario]
  );
}

export async function quitarDeCola(idItem: number): Promise<void> {
  const db = await obtenerDb();
  await db.runAsync('DELETE FROM cola_cuidados WHERE id = ?', [idItem]);
}

export async function registrarFallo(idItem: number, mensaje: string): Promise<void> {
  const db = await obtenerDb();
  await db.runAsync(
    'UPDATE cola_cuidados SET intentos = intentos + 1, ultimo_error = ? WHERE id = ?',
    [mensaje, idItem]
  );
}

export async function contarPendientes(idUsuario: number): Promise<number> {
  const db = await obtenerDb();
  const fila = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM cola_cuidados WHERE id_usuario = ?',
    [idUsuario]
  );
  return fila ? fila.total : 0;
}

// RESULTADO DE LA SINCRONIZACIÓN

// El servidor ya guardó el cuidado
export async function marcarSincronizado(uuid: string): Promise<void> {
  const db = await obtenerDb();
  await db.runAsync('UPDATE cuidados SET en_servidor = 1 WHERE uuid = ?', [uuid]);
}

// Mezcla en SQLite lo que hay en el servidor
export async function guardarDesdeServidor(idUsuario: number, remotos: CuidadoRemoto[]): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    const enCola = await db.getAllAsync<{ uuid_cuidado: string }>(
      'SELECT DISTINCT uuid_cuidado FROM cola_cuidados WHERE id_usuario = ?',
      [idUsuario]
    );
    const pendientes = new Set(enCola.map((f) => f.uuid_cuidado));

    for (const r of remotos) {
      // Si el cuidado tiene cambios hechos en el celular, esos ganan
      if (pendientes.has(r.uuid)) continue;

      await db.runAsync(
        `INSERT INTO cuidados
           (uuid, uuid_planta, id_usuario, id_tipo_cuidado, fecha_cuidado, descripcion, en_servidor, activo)
         VALUES (?, ?, ?, ?, ?, ?, 1, 1)
         ON CONFLICT(uuid) DO UPDATE SET
           uuid_planta = excluded.uuid_planta,
           id_tipo_cuidado = excluded.id_tipo_cuidado,
           fecha_cuidado = excluded.fecha_cuidado,
           descripcion = excluded.descripcion,
           en_servidor = 1,
           activo = 1`,
        [r.uuid, r.uuid_planta, idUsuario, r.id_tipo_cuidado, r.fecha_cuidado, r.descripcion]
      );
    }

    // Si un cuidado ya estaba en el servidor y ya no aparece en la lista
    // lo eliminaron desde otro dispositivo
    const uuidsRemotos = new Set(remotos.map((r) => r.uuid));
    const locales = await db.getAllAsync<{ uuid: string }>(
      'SELECT uuid FROM cuidados WHERE id_usuario = ? AND en_servidor = 1',
      [idUsuario]
    );
    for (const local of locales) {
      if (!uuidsRemotos.has(local.uuid) && !pendientes.has(local.uuid)) {
        await db.runAsync('DELETE FROM cuidados WHERE uuid = ?', [local.uuid]);
      }
    }
  });
}
