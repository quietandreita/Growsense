import * as SQLite from 'expo-sqlite';

// La conexión se abre una sola vez y se reutiliza en toda la app
let conexion: Promise<SQLite.SQLiteDatabase> | null = null;

async function abrirBaseDeDatos(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync('growsense.db');

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    -- Plantas guardadas en el celular (la app lee SIEMPRE de aquí)
    CREATE TABLE IF NOT EXISTS plantas (
      uuid TEXT PRIMARY KEY,
      id_usuario INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      especie TEXT,
      descripcion TEXT,
      fecha_adquisicion TEXT,
      foto_local TEXT,                          -- archivo de la foto en el celular
      foto_remota TEXT,                         -- archivo de la foto en el servidor
      foto_pendiente INTEGER NOT NULL DEFAULT 0, -- 1 = la foto aún no se sube
      en_servidor INTEGER NOT NULL DEFAULT 0,    -- 1 = ya existe en el servidor
      activa INTEGER NOT NULL DEFAULT 1          -- 0 = eliminada, pendiente de avisar al servidor
    );

    -- Cola de sincronización: cambios hechos en el celular que faltan por enviar
    CREATE TABLE IF NOT EXISTS cola_sync (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      uuid_planta TEXT NOT NULL,
      operacion TEXT NOT NULL,                   -- CREAR, EDITAR o ELIMINAR
      intentos INTEGER NOT NULL DEFAULT 0,
      ultimo_error TEXT,
      fecha TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_plantas_usuario ON plantas(id_usuario);
    CREATE INDEX IF NOT EXISTS idx_cola_planta ON cola_sync(uuid_planta);
  `);

  return db;
}

export function obtenerDb(): Promise<SQLite.SQLiteDatabase> {
  if (!conexion) {
    conexion = abrirBaseDeDatos().catch((error) => {
      conexion = null; // si falló el siguiente intento vuelve a abrirla
      throw error;
    });
  }
  return conexion;
}
