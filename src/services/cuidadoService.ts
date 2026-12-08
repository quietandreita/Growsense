import * as Crypto from 'expo-crypto';
import * as repo from '../database/cuidadoRepository';
import * as plantaRepo from '../database/plantaRepository';
import { fechaDeHoy } from '../models/fechas';
import { CambiosCuidado, Cuidado, DatosCuidado, TipoCuidado } from '../models/cuidados';
import { obtenerSesion } from './authService';
import { reprogramarNotificaciones } from './notificacionService';
import { sincronizarEnSegundoPlano } from './syncService';

// OFFLINE FIRST, igual que las plantas, todo se guarda y se lee en SQLite, el celular
// Después de cada cambio se pide una sincronización en segundo plano

// Un cuidado nuevo, editado o eliminado cambia la próxima fecha de los recordatorios
// por eso también se reprograman las notificaciones
function despuesDeGuardar() {
  reprogramarNotificaciones();
  sincronizarEnSegundoPlano();
}

async function idUsuarioActual(): Promise<number> {
  const usuario = await obtenerSesion();
  if (!usuario) throw new Error('No hay una sesión activa');
  return usuario.id_usuario;
}

// Convierte el texto del formulario en datos para guardar, pasa a null
// El tipo ya viene validado por el ViewModel, por eso aquí se exige que exista
function aCambios(datos: DatosCuidado): CambiosCuidado {
  if (datos.id_tipo_cuidado === null) throw new Error('Elige un tipo de cuidado válido');
  return {
    id_tipo_cuidado: datos.id_tipo_cuidado,
    fecha_cuidado: datos.fecha_cuidado,
    descripcion: datos.descripcion.trim() || null,
  };
}

// Tipos de cuidado disponibles, leídos de SQLite
export async function listarTipos(): Promise<TipoCuidado[]> {
  return repo.listarTipos();
}

// 3 1 1 Registrar cuidado
export async function registrarCuidado(uuidPlanta: string, datos: DatosCuidado): Promise<void> {
  const id_usuario = await idUsuarioActual();

  // Todo cuidado debe estar asociado a una planta existente, y no eliminada
  const planta = await plantaRepo.obtener(uuidPlanta, id_usuario);
  if (!planta) throw new Error('La planta no existe o fue eliminada');

  await repo.insertar({
    uuid: Crypto.randomUUID(), // el cuidado nace con su identificador, sin esperar al servidor
    uuid_planta: uuidPlanta,
    id_usuario,
    ...aCambios(datos),
  });
  despuesDeGuardar();
}

// 3 1 2 Consultar historial de una planta, lee de SQLite, ordenado por fecha
export async function listarCuidados(uuidPlanta: string): Promise<Cuidado[]> {
  return repo.listarPorPlanta(uuidPlanta, await idUsuarioActual());
}

// Detalle de un cuidado, para llenar el formulario de edición
export async function obtenerCuidado(uuid: string): Promise<Cuidado> {
  const cuidado = await repo.obtener(uuid, await idUsuarioActual());
  if (!cuidado) throw new Error('El registro de cuidado no existe');
  return cuidado;
}

// 3 1 3 Editar cuidado, solo registros que existen
export async function editarCuidado(uuid: string, datos: DatosCuidado): Promise<void> {
  const id_usuario = await idUsuarioActual();
  await obtenerCuidado(uuid); // si no existe, lanza el error

  await repo.actualizar(uuid, id_usuario, aCambios(datos));
  despuesDeGuardar();
}

// 3 1 4 Eliminar cuidado, solo el propietario, se busca entre los registros del usuario
export async function eliminarCuidado(uuid: string): Promise<void> {
  const id_usuario = await idUsuarioActual();
  await obtenerCuidado(uuid); // si no existe o no es suyo, lanza el error

  await repo.eliminar(uuid, id_usuario);
  despuesDeGuardar();
}

// Registra un cuidado con la fecha de hoy, lo usan Registrar riego de hoy y Marcar hecho
export async function registrarCuidadoDeHoy(uuidPlanta: string, idTipo: number): Promise<void> {
  await registrarCuidado(uuidPlanta, { id_tipo_cuidado: idTipo, fecha_cuidado: fechaDeHoy(), descripcion: '' });
}

// Busca el identificador del tipo RIEGO, regresa null si no existe
export async function idTipoRiego(): Promise<number | null> {
  const tipos = await repo.listarTipos();
  return tipos.find((t) => t.nombre === 'RIEGO')?.id ?? null;
}
