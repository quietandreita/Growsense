import { obtenerDb } from './database';

// Cuentas que se crearon en el celular, sin servidor
// Su id es NEGATIVO, así nunca se confunde con el id de un usuario del servidor

export interface FilaUsuarioLocal {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  contrasena_hash: string;
  sal: string;
}

// La tabla se crea la primera vez que se usa, no cambia el resto de la base de datos
let tabla: Promise<void> | null = null;

async function asegurarTabla(): Promise<void> {
  if (!tabla) {
    tabla = obtenerDb().then((db) =>
      db.execAsync(`
        CREATE TABLE IF NOT EXISTS usuarios_locales (
          id_usuario INTEGER PRIMARY KEY,
          nombre TEXT NOT NULL,
          apellido TEXT NOT NULL,
          correo TEXT NOT NULL UNIQUE,
          contrasena_hash TEXT NOT NULL,
          sal TEXT NOT NULL
        );
      `)
    );
  }
  return tabla;
}

export async function buscarPorCorreo(correo: string): Promise<FilaUsuarioLocal | null> {
  await asegurarTabla();
  const db = await obtenerDb();
  return db.getFirstAsync<FilaUsuarioLocal>('SELECT * FROM usuarios_locales WHERE correo = ?', [correo]);
}

export async function crear(
  datos: { nombre: string; apellido: string; correo: string },
  contrasenaHash: string,
  sal: string
): Promise<void> {
  await asegurarTabla();
  const db = await obtenerDb();
  const fila = await db.getFirstAsync<{ minimo: number | null }>(
    'SELECT MIN(id_usuario) AS minimo FROM usuarios_locales'
  );
  const id = Math.min(-1, (fila?.minimo ?? 0) - 1); // 1, 2, 3
  await db.runAsync(
    `INSERT INTO usuarios_locales (id_usuario, nombre, apellido, correo, contrasena_hash, sal)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, datos.nombre, datos.apellido, datos.correo, contrasenaHash, sal]
  );
}

export async function actualizarDatos(
  id: number,
  datos: { nombre: string; apellido: string; correo: string }
): Promise<void> {
  await asegurarTabla();
  const db = await obtenerDb();
  await db.runAsync('UPDATE usuarios_locales SET nombre = ?, apellido = ?, correo = ? WHERE id_usuario = ?', [
    datos.nombre,
    datos.apellido,
    datos.correo,
    id,
  ]);
}

export async function cambiarContrasena(id: number, contrasenaHash: string, sal: string): Promise<void> {
  await asegurarTabla();
  const db = await obtenerDb();
  await db.runAsync('UPDATE usuarios_locales SET contrasena_hash = ?, sal = ? WHERE id_usuario = ?', [
    contrasenaHash,
    sal,
    id,
  ]);
}

// Una cuenta local no se sincroniza, sus cambios pendientes se descartan
// así no aparecen avisos de sincronización que nunca van a terminar
export async function vaciarColas(idUsuario: number): Promise<void> {
  const db = await obtenerDb();
  await db.withTransactionAsync(async () => {
    for (const cola of ['cola_sync', 'cola_cuidados', 'cola_recordatorios', 'cola_observaciones']) {
      await db.runAsync(`DELETE FROM ${cola} WHERE id_usuario = ?`, [idUsuario]);
    }
  });
}
