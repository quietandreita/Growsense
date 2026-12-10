import type { SQLiteDatabase } from 'expo-sqlite';
import { CambiosPlanta, NuevaPlanta, Planta, PlantaRemota } from '../models/plantas';
import { ItemCola, Operacion } from '../models/sincronizacion';
import { obtenerDb } from './database';

// este archivo maneja la tabla plantas y la cola de sincronización de plantas
export interface FilaPlanta {
  uuid: string;
  id_usuario: number;
  nombre: string;
  especie: string | null;
  descripcion: string | null;
  fecha_adquisicion: string | null;
  foto_local: string | null;
  foto_remota: string | null;
  foto_pendiente: number;
  en_servidor: number;
  activa: number;
  pendiente: number;
}

// pendiente la planta tiene algo en la cola de sincronización
const SELECT_PLANTA = `
  SELECT p.*,
         EXISTS(SELECT 1 FROM cola_sync c WHERE c.uuid_planta = p.uuid) AS pendiente
  FROM plantas p`;

function aPlanta(fila: FilaPlanta): Planta {
  return {
    uuid: fila.uuid,
    id_usuario: fila.id_usuario,
    nombre: fila.nombre,
    especie: fila.especie,
    descripcion: fila.descripcion,
    fecha_adquisicion: fila.fecha_adquisicion,
    foto_local: fila.foto_local,
    foto_remota: fila.foto_remota,
    pendiente: fila.pendiente === 1,
  };
}

// Agrega un elemento a la cola de sincronización
async function encolar(db: SQLiteDatabase, idUsuario: number, uuid: string, operacion: Operacion) {
  await db.runAsync(
    'INSERT INTO cola_sync (id_usuario, uuid_planta, operacion, fecha) VALUES (?, ?, ?, ?)',
    [idUsuario, uuid, operacion, new Date().toISOString()]
  );
}

// Cuando una planta desaparece del celular, sus cuidados y recordatorios también y lo que tenían pendiente Debe llamarse dentro de una transacción
async function borrarCuidadosDePlanta(db: SQLiteDatabase, uuidPlanta: string) {
  await db.runAsync(
    `DELETE FROM cola_recordatorios
     WHERE uuid_recordatorio IN (SELECT uuid FROM recordatorios WHERE uuid_planta = ?)`,
    [uuidPlanta]
  );
  await db.runAsync('DELETE FROM recordatorios WHERE uuid_planta = ?', [uuidPlanta]);
  await db.runAsync(
    `DELETE FROM cola_cuidados
     WHERE uuid_cuidado IN (SELECT uuid FROM cuidados WHERE uuid_planta = ?)`,
    [uuidPlanta]
  );
  await db.runAsync('DELETE FROM cuidados WHERE uuid_planta = ?', [uuidPlanta]);
  await db.runAsync(
    `DELETE FROM cola_observaciones
     WHERE uuid_observacion IN (SELECT uuid FROM observaciones WHERE uuid_planta = ?)`,
    [uuidPlanta]
  );
  await db.runAsync('DELETE FROM observaciones WHERE uuid_planta = ?', [uuidPlanta]);
}

// CRUD LOCAL
// Cada cambio se guarda en la tabla plantas Y en la cola, en una sola transacción o se guardan las dos cosas, o ninguna

export async function listar(idUsuario: number): Promise<Planta[]> {
  const db = await obtenerDb();
  const filas = await db.getAllAsync<FilaPlanta>(
    `${SELECT_PLANTA} WHERE p.id_usuario = ? AND p.activa = 1 ORDER BY p.rowid DESC`,
    [idUsuario]
  );
  return filas.map(aPlanta);
}

export async function obtener(uuid: string, idUsuario: number): Promise<Planta | null> {
  const db = await obtenerDb();
  const fila = await db.getFirstAsync<FilaPlanta>(
    `${SELECT_PLANTA} WHERE p.uuid = ? AND p.id_usuario = ? AND p.activa = 1`,
    [uuid, idUsuario]
  );
  return fila ? aPlanta(fila) : null;
}

// Para la sincronización, regresa la fila completa, incluso si está marcada como eliminada
export async function obtenerFila(uuid: string): Promise<FilaPlanta | null> {
  const db = await obtenerDb();
  return db.getFirstAsync<FilaPlanta>(`${SELECT_PLANTA} WHERE p.uuid = ?`, [uuid]);
}

export async function insertar(planta: NuevaPlanta): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO plantas
         (uuid, id_usuario, nombre, especie, descripcion, fecha_adquisicion,
          foto_local, foto_pendiente, en_servidor, activa)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 1)`,
      [
        planta.uuid,
        planta.id_usuario,
        planta.nombre,
        planta.especie,
        planta.descripcion,
        planta.fecha_adquisicion,
        planta.foto_local,
        planta.foto_local ? 1 : 0,
      ]
    );
    await encolar(db, planta.id_usuario, planta.uuid, 'CREAR');
  });
}

export async function actualizar(
  uuid: string,
  idUsuario: number,
  cambios: CambiosPlanta,
  fotoLocalNueva: string | null
): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    // COALESCE, si no hay foto nueva, se conserva la que ya tenía
    await db.runAsync(
      `UPDATE plantas
       SET nombre = ?, especie = ?, descripcion = ?, fecha_adquisicion = ?,
           foto_local = COALESCE(?, foto_local),
           foto_pendiente = CASE WHEN ? IS NULL THEN foto_pendiente ELSE 1 END
       WHERE uuid = ? AND id_usuario = ?`,
      [
        cambios.nombre,
        cambios.especie,
        cambios.descripcion,
        cambios.fecha_adquisicion,
        fotoLocalNueva,
        fotoLocalNueva,
        uuid,
        idUsuario,
      ]
    );
    await encolar(db, idUsuario, uuid, 'EDITAR');
  });
}

export async function eliminar(uuid: string, idUsuario: number): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    const fila = await db.getFirstAsync<{ en_servidor: number }>(
      'SELECT en_servidor FROM plantas WHERE uuid = ? AND id_usuario = ?',
      [uuid, idUsuario]
    );
    if (!fila) return;

    // Lo que estaba pendiente de esta planta ya no tiene sentido
    await db.runAsync('DELETE FROM cola_sync WHERE uuid_planta = ?', [uuid]);
    await borrarCuidadosDePlanta(db, uuid);

    if (fila.en_servidor === 0) {
      // Nunca llegó al servidor, basta con borrarla del celular
      await db.runAsync('DELETE FROM plantas WHERE uuid = ?', [uuid]);
    } else {
      // Ya existe en el servidor, se oculta y se avisa en la próxima sincronización
      await db.runAsync('UPDATE plantas SET activa = 0 WHERE uuid = ?', [uuid]);
      await encolar(db, idUsuario, uuid, 'ELIMINAR');
    }
  });
}

export async function borrarDefinitivamente(uuid: string): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM cola_sync WHERE uuid_planta = ?', [uuid]);
    await borrarCuidadosDePlanta(db, uuid);
    await db.runAsync('DELETE FROM plantas WHERE uuid = ?', [uuid]);
  });
}

// COLA DE SINCRONIZACIÓN

export async function obtenerCola(idUsuario: number): Promise<ItemCola[]> {
  const db = await obtenerDb();
  return db.getAllAsync<ItemCola>('SELECT * FROM cola_sync WHERE id_usuario = ? ORDER BY id ASC', [
    idUsuario,
  ]);
}

export async function quitarDeCola(idItem: number): Promise<void> {
  const db = await obtenerDb();
  await db.runAsync('DELETE FROM cola_sync WHERE id = ?', [idItem]);
}

export async function registrarFallo(idItem: number, mensaje: string): Promise<void> {
  const db = await obtenerDb();
  await db.runAsync('UPDATE cola_sync SET intentos = intentos + 1, ultimo_error = ? WHERE id = ?', [
    mensaje,
    idItem,
  ]);
}

export async function contarPendientes(idUsuario: number): Promise<number> {
  const db = await obtenerDb();
  const fila = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM cola_sync WHERE id_usuario = ?',
    [idUsuario]
  );
  return fila ? fila.total : 0;
}

// RESULTADO DE LA SINCRONIZACIÓN

// El servidor ya guardó la planta
export async function marcarSincronizada(
  uuid: string,
  fotoRemota: string | null,
  fotoEnviada: string | null
): Promise<void> {
  const db = await obtenerDb();
  // La foto deja de estar pendiente solo si es la misma que se acaba de enviar, si el usuario cambió la foto mientras se subía, sigue pendiente
  await db.runAsync(
    `UPDATE plantas
     SET en_servidor = 1,
         foto_remota = ?,
         foto_pendiente = CASE WHEN foto_local IS ? THEN 0 ELSE foto_pendiente END
     WHERE uuid = ?`,
    [fotoRemota, fotoEnviada, uuid]
  );
}

// Mezcla en SQLite lo que hay en el servidor
export async function guardarDesdeServidor(idUsuario: number, remotas: PlantaRemota[]): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    const enCola = await db.getAllAsync<{ uuid_planta: string }>(
      'SELECT DISTINCT uuid_planta FROM cola_sync WHERE id_usuario = ?',
      [idUsuario]
    );
    const pendientes = new Set(enCola.map((f) => f.uuid_planta));

    for (const r of remotas) {
      // Si la planta tiene cambios hechos en el celular, esos son los que ganan, no se toca
      if (pendientes.has(r.uuid)) continue;

      await db.runAsync(
        `INSERT INTO plantas
           (uuid, id_usuario, nombre, especie, descripcion, fecha_adquisicion,
            foto_remota, foto_pendiente, en_servidor, activa)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, 1, 1)
         ON CONFLICT(uuid) DO UPDATE SET
           nombre = excluded.nombre,
           especie = excluded.especie,
           descripcion = excluded.descripcion,
           fecha_adquisicion = excluded.fecha_adquisicion,
           foto_local = CASE WHEN plantas.foto_remota IS excluded.foto_remota
                             THEN plantas.foto_local ELSE NULL END,
           foto_remota = excluded.foto_remota,
           en_servidor = 1,
           activa = 1`,
        [r.uuid, idUsuario, r.nombre, r.especie, r.descripcion, r.fecha_adquisicion, r.foto]
      );
    }

    // Si una planta ya estaba en el servidor y ya no aparece en la lista la eliminaron desde otro dispositivo
    const uuidsRemotos = new Set(remotas.map((r) => r.uuid));
    const locales = await db.getAllAsync<{ uuid: string }>(
      'SELECT uuid FROM plantas WHERE id_usuario = ? AND en_servidor = 1',
      [idUsuario]
    );
    for (const local of locales) {
      if (!uuidsRemotos.has(local.uuid) && !pendientes.has(local.uuid)) {
        await borrarCuidadosDePlanta(db, local.uuid);
        await db.runAsync('DELETE FROM plantas WHERE uuid = ?', [local.uuid]);
      }
    }
  });
}
