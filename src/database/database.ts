import * as SQLite from 'expo-sqlite';

// La conexión se abre una sola vez y se reutiliza en toda la app
let conexion: Promise<SQLite.SQLiteDatabase> | null = null;

async function abrirBaseDeDatos(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync('growsense.db');

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    -- Plantas guardadas en el celular, la app lee SIEMPRE de aquí
    CREATE TABLE IF NOT EXISTS plantas (
      uuid TEXT PRIMARY KEY,
      id_usuario INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      especie TEXT,
      descripcion TEXT,
      fecha_adquisicion TEXT,
      foto_local TEXT, -- archivo de la foto en el celular
      foto_remota TEXT, -- archivo de la foto en el servidor
      foto_pendiente INTEGER NOT NULL DEFAULT 0, -- 1 la foto aún no se sube
      en_servidor INTEGER NOT NULL DEFAULT 0, -- 1 ya existe en el servidor
      activa INTEGER NOT NULL DEFAULT 1 -- 0 eliminada, pendiente de avisar al servidor
    );

    -- Cola de sincronización, cambios hechos en el celular que faltan por enviar
    CREATE TABLE IF NOT EXISTS cola_sync (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      uuid_planta TEXT NOT NULL,
      operacion TEXT NOT NULL, -- CREAR, EDITAR o ELIMINAR
      intentos INTEGER NOT NULL DEFAULT 0,
      ultimo_error TEXT,
      fecha TEXT NOT NULL
    );

    -- Tipos de cuidado, riego, fertilización Se llenan con valores iniciales para
    -- poder registrar cuidados sin internet, la sincronización los actualiza
    CREATE TABLE IF NOT EXISTS tipos_cuidado (
      id_tipo_cuidado INTEGER PRIMARY KEY,
      nombre TEXT NOT NULL
    );
    INSERT OR IGNORE INTO tipos_cuidado (id_tipo_cuidado, nombre)
    VALUES (1, 'RIEGO'), (2, 'FERTILIZACION'), (3, 'OTRO');

    -- Cuidados guardados en el celular, el historial se lee SIEMPRE de aquí
    CREATE TABLE IF NOT EXISTS cuidados (
      uuid TEXT PRIMARY KEY,
      uuid_planta TEXT NOT NULL,
      id_usuario INTEGER NOT NULL,
      id_tipo_cuidado INTEGER NOT NULL,
      fecha_cuidado TEXT NOT NULL, -- AAAA MM DD
      descripcion TEXT,
      en_servidor INTEGER NOT NULL DEFAULT 0, -- 1 ya existe en el servidor
      activo INTEGER NOT NULL DEFAULT 1 -- 0 eliminado, pendiente de avisar al servidor
    );

    -- Cola de sincronización de cuidados, igual que cola sync, pero para cuidados
    CREATE TABLE IF NOT EXISTS cola_cuidados (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      uuid_cuidado TEXT NOT NULL,
      operacion TEXT NOT NULL, -- CREAR, EDITAR o ELIMINAR
      intentos INTEGER NOT NULL DEFAULT 0,
      ultimo_error TEXT,
      fecha TEXT NOT NULL
    );

    -- Recordatorios, a esta planta le toca este cuidado cada N días
    -- La próxima fecha NO se guarda, se calcula con el último cuidado registrado
    CREATE TABLE IF NOT EXISTS recordatorios (
      uuid TEXT PRIMARY KEY,
      uuid_planta TEXT NOT NULL,
      id_usuario INTEGER NOT NULL,
      id_tipo_cuidado INTEGER NOT NULL,
      frecuencia_dias INTEGER NOT NULL,
      activo INTEGER NOT NULL DEFAULT 1, -- 0 desactivado, sin notificaciones
      fecha_creacion TEXT NOT NULL, -- AAAA MM DD
      en_servidor INTEGER NOT NULL DEFAULT 0
    );

    -- Cola de sincronización de recordatorios
    CREATE TABLE IF NOT EXISTS cola_recordatorios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      uuid_recordatorio TEXT NOT NULL,
      operacion TEXT NOT NULL, -- CREAR o EDITAR
      intentos INTEGER NOT NULL DEFAULT 0,
      ultimo_error TEXT,
      fecha TEXT NOT NULL
    );

    -- Observaciones de las plantas, el historial se lee SIEMPRE de aquí
    CREATE TABLE IF NOT EXISTS observaciones (
      uuid TEXT PRIMARY KEY,
      uuid_planta TEXT NOT NULL,
      id_usuario INTEGER NOT NULL,
      contenido TEXT NOT NULL DEFAULT '',
      fecha_creacion TEXT NOT NULL, -- AAAA-MM-DD HH:MM:SS
      en_servidor INTEGER NOT NULL DEFAULT 0, -- 1 ya existe en el servidor
      activo INTEGER NOT NULL DEFAULT 1 -- 0 observación invalidada
    );

    -- Cola de sincronización de observaciones, solo se crean
    CREATE TABLE IF NOT EXISTS cola_observaciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      uuid_observacion TEXT NOT NULL,
      operacion TEXT NOT NULL, -- siempre CREAR
      intentos INTEGER NOT NULL DEFAULT 0,
      ultimo_error TEXT,
      fecha TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_observaciones_planta ON observaciones(uuid_planta);
    CREATE INDEX IF NOT EXISTS idx_cola_observacion ON cola_observaciones(uuid_observacion);

    CREATE INDEX IF NOT EXISTS idx_recordatorios_planta ON recordatorios(uuid_planta);
    CREATE INDEX IF NOT EXISTS idx_cola_recordatorio ON cola_recordatorios(uuid_recordatorio);
    CREATE INDEX IF NOT EXISTS idx_plantas_usuario ON plantas(id_usuario);
    CREATE INDEX IF NOT EXISTS idx_cola_planta ON cola_sync(uuid_planta);
    CREATE INDEX IF NOT EXISTS idx_cuidados_planta ON cuidados(uuid_planta);
    CREATE INDEX IF NOT EXISTS idx_cola_cuidado ON cola_cuidados(uuid_cuidado);
  `);

  return db;
}

export function obtenerDb(): Promise<SQLite.SQLiteDatabase> {
  if (!conexion) {
    conexion = abrirBaseDeDatos().catch((error) => {
      conexion = null; // si falló, el siguiente intento vuelve a abrirla
      throw error;
    });
  }
  return conexion;
}
