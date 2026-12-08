import * as Crypto from 'expo-crypto';
import * as plantaRepo from '../database/plantaRepository';
import * as repo from '../database/recordatorioRepository';
import { fechaDeHoy } from '../models/fechas';
import { DatosRecordatorio, frecuenciaDeTexto, Recordatorio, RecordatorioConPlanta } from '../models/recordatorios';
import { obtenerSesion } from './authService';
import { reprogramarNotificaciones } from './notificacionService';
import { sincronizarEnSegundoPlano } from './syncService';

// OFFLINE FIRST, igual que plantas y cuidados, todo se guarda y se lee en SQLite
// Después de cada cambio, primero se GUARDA, luego se reprograman las notificaciones
// así los avisos nuevos siempre usan lo ya guardado y se pide sincronizar

async function idUsuarioActual(): Promise<number> {
  const usuario = await obtenerSesion();
  if (!usuario) throw new Error('No hay una sesión activa');
  return usuario.id_usuario;
}

function despuesDeGuardar() {
  reprogramarNotificaciones(true); // pide permiso de notificaciones la primera vez
  sincronizarEnSegundoPlano();
}

// 4 1 5 Mostrar próxima fecha, la lista ya trae la fecha calculada de cada recordatorio
// Solo se leen recordatorios de plantas del usuario
export async function listarRecordatorios(uuidPlanta: string): Promise<Recordatorio[]> {
  return repo.listarPorPlanta(uuidPlanta, await idUsuarioActual());
}

// Recordatorios de todas las plantas del usuario, el más próximo primero
export async function listarTodosLosRecordatorios(): Promise<RecordatorioConPlanta[]> {
  const lista = await repo.listarTodos(await idUsuarioActual());
  return lista.sort((a, b) => a.proxima_fecha.localeCompare(b.proxima_fecha));
}

export async function obtenerRecordatorio(uuid: string): Promise<Recordatorio> {
  const recordatorio = await repo.obtener(uuid, await idUsuarioActual());
  if (!recordatorio) throw new Error('El recordatorio no existe');
  return recordatorio;
}

// 4 1 1 Establecer frecuencia 4 1 2 Programar recordatorio
export async function programarRecordatorio(uuidPlanta: string, datos: DatosRecordatorio): Promise<void> {
  const id_usuario = await idUsuarioActual();
  const frecuencia = frecuenciaDeTexto(datos.frecuencia_dias);
  if (frecuencia === null || datos.id_tipo_cuidado === null) throw new Error('Datos del recordatorio incompletos');

  // Debe asociarse a una planta existente
  const planta = await plantaRepo.obtener(uuidPlanta, id_usuario);
  if (!planta) throw new Error('La planta no existe o fue eliminada');

  // No se permiten duplicados del mismo cuidado en la misma planta
  if (await repo.existe(uuidPlanta, datos.id_tipo_cuidado, id_usuario)) {
    throw new Error('Esta planta ya tiene un recordatorio de ese cuidado. Edítalo en lugar de crear otro.');
  }

  await repo.insertar({
    uuid: Crypto.randomUUID(),
    uuid_planta: uuidPlanta,
    id_usuario,
    id_tipo_cuidado: datos.id_tipo_cuidado,
    frecuencia_dias: frecuencia,
    fecha_creacion: fechaDeHoy(),
  });
  despuesDeGuardar();
}

// 4 1 3 Modificar recordatorio, la frecuencia Solo recordatorios que existen
export async function modificarRecordatorio(uuid: string, frecuenciaTexto: string): Promise<void> {
  const id_usuario = await idUsuarioActual();
  const recordatorio = await obtenerRecordatorio(uuid); // si no existe, lanza el error
  const frecuencia = frecuenciaDeTexto(frecuenciaTexto);
  if (frecuencia === null) throw new Error('La frecuencia debe ser mayor a 0');

  await repo.actualizar(uuid, id_usuario, { frecuencia_dias: frecuencia, activo: recordatorio.activo });
  despuesDeGuardar();
}

// 4 1 4 Activar o desactivar Se aplica de inmediato, las notificaciones se reprograman al instante
export async function cambiarEstado(uuid: string, activo: boolean): Promise<void> {
  const id_usuario = await idUsuarioActual();
  const recordatorio = await obtenerRecordatorio(uuid); // si no existe, lanza el error

  await repo.actualizar(uuid, id_usuario, { frecuencia_dias: recordatorio.frecuencia_dias, activo });
  despuesDeGuardar();
}
