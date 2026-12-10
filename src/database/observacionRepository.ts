import { NuevaObservacion, Observacion, ObservacionRemota } from '../models/observaciones';
import { ItemColaObservacion } from '../models/sincronizacion';
import { obtenerDb } from './database';

// esta tabla guarda las observaciones de cada planta, y la cola de sincronización de observaciones
export interface FilaObservacion {
  uuid: string;
  uuid_planta: string;
  id_usuario: number;
  contenido: string;
  fecha_creacion: string;
  en_servidor: number;
  pendiente: number;
}

// pendiente significa que la observación todavía está en la cola
const SELECT_OBSERVACION = `
  SELECT o.*,
         EXISTS(SELECT 1 FROM cola_observaciones q WHERE q.uuid_observacion = o.uuid) AS pendiente
  FROM observaciones o`;

function aObservacion(fila: FilaObservacion): Observacion {
  return {
    uuid: fila.uuid,
    uuid_planta: fila.uuid_planta,
    id_usuario: fila.id_usuario,
    contenido: fila.contenido,
    fecha_creacion: fila.fecha_creacion,
    pendiente: fila.pendiente === 1,
  };
}

// CONSULTAS

// solo las observaciones de la planta y del usuario, de la más nueva a la más antigua
export async function listarPorPlanta(uuidPlanta: string, idUsuario: number): Promise<Observacion[]> {
  const db = await obtenerDb();
  const filas = await db.getAllAsync<FilaObservacion>(
    `${SELECT_OBSERVACION}
     WHERE o.uuid_planta = ? AND o.id_usuario = ? AND o.activo = 1
     ORDER BY o.fecha_creacion DESC, o.rowid DESC`,
    [uuidPlanta, idUsuario]
  );
  return filas.map(aObservacion);
}

export async function obtenerFila(uuid: string): Promise<FilaObservacion | null> {
  const db = await obtenerDb();
  return db.getFirstAsync<FilaObservacion>(`${SELECT_OBSERVACION} WHERE o.uuid = ?`, [uuid]);
}

// REGISTRAR

// guarda la observación y la anota en la cola, las dos cosas en una transacción
export async function insertar(observacion: NuevaObservacion): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO observaciones
         (uuid, uuid_planta, id_usuario, contenido, fecha_creacion, en_servidor, activo)
       VALUES (?, ?, ?, ?, ?, 0, 1)`,
      [
        observacion.uuid,
        observacion.uuid_planta,
        observacion.id_usuario,
        observacion.contenido,
        observacion.fecha_creacion,
      ]
    );
    await db.runAsync(
      `INSERT INTO cola_observaciones (id_usuario, uuid_observacion, operacion, fecha)
       VALUES (?, ?, 'CREAR', ?)`,
      [observacion.id_usuario, observacion.uuid, new Date().toISOString()]
    );
  });
}

// COLA DE SINCRONIZACIÓN

export async function obtenerCola(idUsuario: number): Promise<ItemColaObservacion[]> {
  const db = await obtenerDb();
  return db.getAllAsync<ItemColaObservacion>(
    'SELECT * FROM cola_observaciones WHERE id_usuario = ? ORDER BY id ASC',
    [idUsuario]
  );
}

export async function quitarDeCola(idItem: number): Promise<void> {
  const db = await obtenerDb();
  await db.runAsync('DELETE FROM cola_observaciones WHERE id = ?', [idItem]);
}

export async function registrarFallo(idItem: number, mensaje: string): Promise<void> {
  const db = await obtenerDb();
  await db.runAsync(
    'UPDATE cola_observaciones SET intentos = intentos + 1, ultimo_error = ? WHERE id = ?',
    [mensaje, idItem]
  );
}

export async function contarPendientes(idUsuario: number): Promise<number> {
  const db = await obtenerDb();
  const fila = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM cola_observaciones WHERE id_usuario = ?',
    [idUsuario]
  );
  return fila ? fila.total : 0;
}

// RESULTADO DE LA SINCRONIZACIÓN

// El servidor ya guardó la observación
export async function marcarSincronizada(uuid: string): Promise<void> {
  const db = await obtenerDb();
  await db.runAsync('UPDATE observaciones SET en_servidor = 1 WHERE uuid = ?', [uuid]);
}

// Mezcla en SQLite lo que hay en el servidor
export async function guardarDesdeServidor(idUsuario: number, remotas: ObservacionRemota[]): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    const enCola = await db.getAllAsync<{ uuid_observacion: string }>(
      'SELECT DISTINCT uuid_observacion FROM cola_observaciones WHERE id_usuario = ?',
      [idUsuario]
    );
    const pendientes = new Set(enCola.map((f) => f.uuid_observacion));

    for (const r of remotas) {
      // Si la observación todavía está pendiente en el celular, no se toca
      if (pendientes.has(r.uuid)) continue;

      await db.runAsync(
        `INSERT INTO observaciones
           (uuid, uuid_planta, id_usuario, contenido, fecha_creacion, en_servidor, activo)
         VALUES (?, ?, ?, ?, ?, 1, 1)
         ON CONFLICT(uuid) DO UPDATE SET
           contenido = excluded.contenido,
           fecha_creacion = excluded.fecha_creacion,
           en_servidor = 1,
           activo = 1`,
        [r.uuid, r.uuid_planta, idUsuario, r.contenido, r.fecha_creacion]
      );
    }

    // Si una observación ya estaba en el servidor y ya no aparece en la lista
    // la eliminaron o la invalidaron desde otro lado, así que se borra del celular
    const uuidsRemotos = new Set(remotas.map((r) => r.uuid));
    const locales = await db.getAllAsync<{ uuid: string }>(
      'SELECT uuid FROM observaciones WHERE id_usuario = ? AND en_servidor = 1',
      [idUsuario]
    );
    for (const local of locales) {
      if (!uuidsRemotos.has(local.uuid) && !pendientes.has(local.uuid)) {
        await db.runAsync('DELETE FROM observaciones WHERE uuid = ?', [local.uuid]);
      }
    }
  });
}
