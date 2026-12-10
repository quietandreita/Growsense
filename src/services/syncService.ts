import { File } from 'expo-file-system';
import * as cuidadoRepo from '../database/cuidadoRepository';
import * as observacionRepo from '../database/observacionRepository';
import * as repo from '../database/plantaRepository';
import * as recordatorioRepo from '../database/recordatorioRepository';
import * as usuarioLocalRepo from '../database/usuarioLocalRepository';
import { FilaPlanta } from '../database/plantaRepository';
import { CuidadoRemoto, TipoCuidado } from '../models/cuidados';
import { ObservacionRemota } from '../models/observaciones';
import { PlantaRemota } from '../models/plantas';
import { calcularProximaFecha, RecordatorioRemoto } from '../models/recordatorios';
import { ItemCola, ItemColaCuidado, ItemColaObservacion, ItemColaRecordatorio, Operacion, ResultadoSync } from '../models/sincronizacion';
import { esErrorDeRed, estadoHttp, peticion } from './api';
import { esCuentaLocal, obtenerSesion } from './authService';
import { archivoFotoLocal } from './fotoService';
import { reprogramarNotificaciones } from './notificacionService';

// 
// SINCRONIZACIÓN, offline first
// 
// La app siempre guarda primero en SQLite y anota el cambio en la cola
// Aquí se vacía esa cola cuando hay conexión
// 1 SUBIR, se envía al servidor cada cambio pendiente, en orden
// 2 BAJAR, se descarga lo que hay en el servidor y se mezcla con SQLite
// Si se pierde la conexión a la mitad, lo que falta se queda en la cola
// 
// Se sincronizan tres cosas, en este orden, primero las PLANTAS y después sus
// CUIDADOS y RECORDATORIOS, necesitan que su planta ya exista en el servidor
// 

let enCurso: Promise<ResultadoSync> | null = null;
let repetir = false;
const oyentes = new Set<() => void>();

// Las pantallas se suscriben para refrescarse cuando termina una sincronización
export function alTerminarSincronizacion(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

// Pide una sincronización Si ya hay una en curso, pide repetirla al terminar
// por si hubo cambios nuevos mientras tanto y regresa la misma
export function sincronizar(): Promise<ResultadoSync> {
  if (enCurso) {
    repetir = true;
    return enCurso;
  }
  enCurso = correr().finally(() => {
    oyentes.forEach((oyente) => oyente());
  });
  return enCurso;
}

// Para usarla sin esperar el resultado, después de guardar algo en el celular
export function sincronizarEnSegundoPlano(): void {
  sincronizar().catch(() => {});
}

export async function contarCambiosPendientes(): Promise<number> {
  const usuario = await obtenerSesion();
  if (!usuario || esCuentaLocal(usuario)) return 0; // una cuenta local no tiene nada que sincronizar
  const plantas = await repo.contarPendientes(usuario.id_usuario);
  const cuidados = await cuidadoRepo.contarPendientes(usuario.id_usuario);
  const recordatorios = await recordatorioRepo.contarPendientes(usuario.id_usuario);
  const observaciones = await observacionRepo.contarPendientes(usuario.id_usuario);
  return plantas + cuidados + recordatorios + observaciones;
}

// Motivo por el que el servidor rechazó un cambio pendiente, vacío si no hay ninguno
export async function motivoDeRechazo(): Promise<string> {
  const usuario = await obtenerSesion();
  if (!usuario) return '';
  const colas = [
    ...(await repo.obtenerCola(usuario.id_usuario)),
    ...(await cuidadoRepo.obtenerCola(usuario.id_usuario)),
    ...(await recordatorioRepo.obtenerCola(usuario.id_usuario)),
    ...(await observacionRepo.obtenerCola(usuario.id_usuario)),
  ];
  const conFallo = colas.find((item) => item.ultimo_error);
  return conFallo?.ultimo_error ?? '';
}

async function correr(): Promise<ResultadoSync> {
  let resultado: ResultadoSync = { exito: false, mensaje: '' };
  do {
    repetir = false;
    resultado = await ejecutarSincronizacion();
  } while (repetir); // si alguien pidió sincronizar mientras corría, p ej volvió el internet, se vuelve a intentar
  // Se libera justo aquí, sin esperas de por medio, para que ninguna petición se pierda entre el ciclo y la salida
  enCurso = null;
  return resultado;
}

function mensajeDe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

const SIN_CONEXION: ResultadoSync = { exito: false, mensaje: 'Sin conexión con el servidor' };

// Envía una cola completa al servidor, en orden Sirve para plantas y para cuidados
// Regresa false si se perdió la conexión, lo que falte se queda en la cola
async function vaciarCola<T extends { id: number; operacion: Operacion }>(
  cola: T[],
  claveDe: (item: T) => string, // uuid de la planta o del cuidado
  enviar: (item: T) => Promise<void>,
  quitar: (idItem: number) => Promise<void>,
  registrarFallo: (idItem: number, mensaje: string) => Promise<void>
): Promise<boolean> {
  for (let i = 0; i < cola.length; i++) {
    const item = cola[i];

    // Si hay una edición más reciente del mismo elemento, esta ya no hace falta
    // la más reciente enviará los datos actuales
    const hayEdicionMasReciente =
      item.operacion === 'EDITAR' &&
      cola.slice(i + 1).some((o) => claveDe(o) === claveDe(item) && o.operacion === 'EDITAR');
    if (hayEdicionMasReciente) {
      await quitar(item.id);
      continue;
    }

    try {
      await enviar(item);
      await quitar(item.id);
    } catch (error) {
      if (esErrorDeRed(error)) return false; // sin conexión, nos detenemos
      // El servidor rechazó este cambio, se queda en la cola y se sigue con los demás
      await registrarFallo(item.id, mensajeDe(error));
    }
  }
  return true;
}

async function ejecutarSincronizacion(): Promise<ResultadoSync> {
  try {
    const usuario = await obtenerSesion();
    if (!usuario) return { exito: false, mensaje: 'No hay una sesión activa' };
    const idUsuario = usuario.id_usuario;

    // Una cuenta local no tiene servidor, sus datos viven solo en este celular
    if (esCuentaLocal(usuario)) {
      await usuarioLocalRepo.vaciarColas(idUsuario);
      await reprogramarNotificaciones();
      return { exito: true, mensaje: 'Cuenta local, sin servidor' };
    }

    // 1 SUBIR los cambios pendientes
    // Primero las plantas
    const plantasSubidas = await vaciarCola(
      await repo.obtenerCola(idUsuario),
      (item) => item.uuid_planta,
      (item) => enviarItem(item, idUsuario),
      repo.quitarDeCola,
      repo.registrarFallo
    );
    if (!plantasSubidas) return SIN_CONEXION;

    // y después los cuidados
    const cuidadosSubidos = await vaciarCola(
      await cuidadoRepo.obtenerCola(idUsuario),
      (item) => item.uuid_cuidado,
      (item) => enviarCuidado(item, idUsuario),
      cuidadoRepo.quitarDeCola,
      cuidadoRepo.registrarFallo
    );
    if (!cuidadosSubidos) return SIN_CONEXION;

    // y por último los recordatorios
    const recordatoriosSubidos = await vaciarCola(
      await recordatorioRepo.obtenerCola(idUsuario),
      (item) => item.uuid_recordatorio,
      (item) => enviarRecordatorio(item, idUsuario),
      recordatorioRepo.quitarDeCola,
      recordatorioRepo.registrarFallo
    );
    if (!recordatoriosSubidos) return SIN_CONEXION;

    // y las observaciones
    const observacionesSubidas = await vaciarCola(
      await observacionRepo.obtenerCola(idUsuario),
      (item) => item.uuid_observacion,
      (item) => enviarObservacion(item, idUsuario),
      observacionRepo.quitarDeCola,
      observacionRepo.registrarFallo
    );
    if (!observacionesSubidas) return SIN_CONEXION;

    // 2 BAJAR lo que hay en el servidor
    const remotas: PlantaRemota[] = await peticion(`/plantas?id_usuario=${idUsuario}`, 'GET');
    await repo.guardarDesdeServidor(idUsuario, remotas);

    const tipos: TipoCuidado[] = await peticion('/plantas/cuidados/tipos', 'GET');
    await cuidadoRepo.guardarTipos(tipos);

    const cuidados: CuidadoRemoto[] = await peticion(`/plantas/cuidados?id_usuario=${idUsuario}`, 'GET');
    await cuidadoRepo.guardarDesdeServidor(idUsuario, cuidados);

    const recordatorios: RecordatorioRemoto[] = await peticion(
      `/plantas/recordatorios?id_usuario=${idUsuario}`,
      'GET'
    );
    await recordatorioRepo.guardarDesdeServidor(idUsuario, recordatorios);

    const observaciones: ObservacionRemota[] = await peticion(
      `/plantas/observaciones?id_usuario=${idUsuario}`,
      'GET'
    );
    await observacionRepo.guardarDesdeServidor(idUsuario, observaciones);

    // Pudo cambiar algo, plantas, cuidados o recordatorios, se actualizan los avisos
    await reprogramarNotificaciones();

    return { exito: true, mensaje: 'Sincronizado' };
  } catch (error) {
    return { exito: false, mensaje: mensajeDe(error) };
  }
}

// Envía un cambio de la cola al servidor
async function enviarItem(item: ItemCola, idUsuario: number): Promise<void> {
  const planta = await repo.obtenerFila(item.uuid_planta);
  if (!planta) return; // ya no existe en el celular, no hay nada que enviar

  if (item.operacion === 'ELIMINAR') {
    try {
      await peticion(`/plantas/${planta.uuid}?id_usuario=${idUsuario}`, 'DELETE');
    } catch (error) {
      if (estadoHttp(error) !== 404) throw error; // 404 ya no estaba en el servidor
    }
    await repo.borrarDefinitivamente(planta.uuid);
    return;
  }

  // CREAR o EDITAR, se envían los datos ACTUALES de la planta
  const esNueva = item.operacion === 'CREAR';
  const { formulario, fotoEnviada } = prepararEnvio(planta, idUsuario);

  try {
    const respuesta = await peticion(
      esNueva ? '/plantas' : `/plantas/${planta.uuid}`,
      esNueva ? 'POST' : 'PUT',
      formulario
    );
    await repo.marcarSincronizada(planta.uuid, respuesta.foto ?? null, fotoEnviada);
  } catch (error) {
    // Editar una planta que ya no existe en el servidor, se ignora
    // la bajada de datos la quitará del celular
    if (!esNueva && estadoHttp(error) === 404) return;
    throw error;
  }
}

// Arma el formulario, FormData con los datos de la planta y, si hace falta, su foto
function prepararEnvio(planta: FilaPlanta, idUsuario: number) {
  const formulario = new FormData();
  formulario.append('uuid', planta.uuid);
  formulario.append('id_usuario', String(idUsuario));
  formulario.append('nombre', planta.nombre);
  formulario.append('especie', planta.especie ?? '');
  formulario.append('fecha_adquisicion', planta.fecha_adquisicion ?? '');
  formulario.append('descripcion', planta.descripcion ?? '');

  let fotoEnviada: string | null = null;
  if (planta.foto_pendiente === 1 && planta.foto_local) {
    const archivo: File = archivoFotoLocal(planta.foto_local);
    if (archivo.exists) {
      formulario.append('foto', archivo as any);
      fotoEnviada = planta.foto_local;
    }
  }
  return { formulario, fotoEnviada };
}

// Envía un cambio de la cola de cuidados al servidor
async function enviarCuidado(item: ItemColaCuidado, idUsuario: number): Promise<void> {
  const cuidado = await cuidadoRepo.obtenerFila(item.uuid_cuidado);
  if (!cuidado) return; // ya no existe en el celular, no hay nada que enviar

  if (item.operacion === 'ELIMINAR') {
    try {
      await peticion(`/plantas/cuidados/${cuidado.uuid}?id_usuario=${idUsuario}`, 'DELETE');
    } catch (error) {
      if (estadoHttp(error) !== 404) throw error; // 404 ya no estaba en el servidor
    }
    await cuidadoRepo.borrarDefinitivamente(cuidado.uuid);
    return;
  }

  // CREAR o EDITAR, se envían los datos ACTUALES del cuidado
  const esNuevo = item.operacion === 'CREAR';
  const datos = {
    uuid: cuidado.uuid,
    id_usuario: idUsuario,
    uuid_planta: cuidado.uuid_planta,
    id_tipo_cuidado: cuidado.id_tipo_cuidado,
    fecha_cuidado: cuidado.fecha_cuidado,
    descripcion: cuidado.descripcion ?? '',
  };

  try {
    await peticion(esNuevo ? '/plantas/cuidados' : `/plantas/cuidados/${cuidado.uuid}`, esNuevo ? 'POST' : 'PUT', datos);
    await cuidadoRepo.marcarSincronizado(cuidado.uuid);
  } catch (error) {
    // Editar un cuidado que ya no existe en el servidor, se ignora
    // la bajada de datos lo quitará del celular
    if (!esNuevo && estadoHttp(error) === 404) return;
    throw error;
  }
}

// Envía un cambio de la cola de recordatorios al servidor
async function enviarRecordatorio(item: ItemColaRecordatorio, idUsuario: number): Promise<void> {
  const recordatorio = await recordatorioRepo.obtenerFila(item.uuid_recordatorio);
  if (!recordatorio) return; // ya no existe en el celular, no hay nada que enviar
  if (item.operacion === 'ELIMINAR') return; // los recordatorios no se eliminan

  const esNuevo = item.operacion === 'CREAR';
  const datos = {
    uuid: recordatorio.uuid,
    id_usuario: idUsuario,
    uuid_planta: recordatorio.uuid_planta,
    id_tipo_cuidado: recordatorio.id_tipo_cuidado,
    frecuencia_dias: recordatorio.frecuencia_dias,
    activo: recordatorio.activo === 1,
    // La próxima fecha se calcula en la app, el servidor solo la guarda
    proxima_fecha: calcularProximaFecha(
      recordatorio.ultima_fecha,
      recordatorio.fecha_creacion,
      recordatorio.frecuencia_dias
    ),
    fecha_creacion: recordatorio.fecha_creacion,
  };

  try {
    await peticion(
      esNuevo ? '/plantas/recordatorios' : `/plantas/recordatorios/${recordatorio.uuid}`,
      esNuevo ? 'POST' : 'PUT',
      datos
    );
    await recordatorioRepo.marcarSincronizado(recordatorio.uuid);
  } catch (error) {
    // Modificar un recordatorio que ya no existe en el servidor, se ignora
    // la bajada de datos lo quitará del celular
    if (!esNuevo && estadoHttp(error) === 404) return;
    throw error;
  }
}

// Envía una observación de la cola al servidor
async function enviarObservacion(item: ItemColaObservacion, idUsuario: number): Promise<void> {
  const observacion = await observacionRepo.obtenerFila(item.uuid_observacion);
  if (!observacion) return; // ya no existe en el celular, no hay nada que enviar

  try {
    await peticion('/plantas/observaciones', 'POST', {
      uuid: observacion.uuid,
      id_usuario: idUsuario,
      uuid_planta: observacion.uuid_planta,
      contenido: observacion.contenido,
      fecha_creacion: observacion.fecha_creacion,
    });
    await observacionRepo.marcarSincronizada(observacion.uuid);
  } catch (error) {
    // Si la planta ya no existe en el servidor, la observación tampoco tiene a dónde ir
    if (estadoHttp(error) === 404) {
      await observacionRepo.marcarSincronizada(observacion.uuid);
      return;
    }
    throw error;
  }
}
