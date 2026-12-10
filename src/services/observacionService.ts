import * as Crypto from 'expo-crypto';
import * as repo from '../database/observacionRepository';
import * as plantaRepo from '../database/plantaRepository';
import { fechaHoraActual } from '../models/fechas';
import { Observacion } from '../models/observaciones';
import { obtenerSesion } from './authService';
import { sincronizarEnSegundoPlano } from './syncService';

// Offline First, igual que plantas y cuidados, todo se guarda y se lee en SQLite
// Después de guardar se pide una sincronización en segundo plano

async function idUsuarioActual(): Promise<number> {
  const usuario = await obtenerSesion();
  if (!usuario) throw new Error('No hay una sesión activa');
  return usuario.id_usuario;
}

// 5.1.1 Registrar observación
export async function registrarObservacion(uuidPlanta: string, contenido: string): Promise<void> {
  const id_usuario = await idUsuarioActual();

  // La observación debe estar asociada a una planta existente, y no eliminada
  const planta = await plantaRepo.obtener(uuidPlanta, id_usuario);
  if (!planta) throw new Error('La planta no existe o fue eliminada');

  await repo.insertar({
    uuid: Crypto.randomUUID(), // nace con su identificador, sin esperar al servidor
    uuid_planta: uuidPlanta,
    id_usuario,
    contenido: contenido.trim(), // el contenido puede quedar vacío
    fecha_creacion: fechaHoraActual(), // se registra la fecha de creación
  });
  sincronizarEnSegundoPlano();
}

// 5.1.2 Consultar observaciones, solo de esa planta y de ese usuario, lee de SQLite
export async function listarObservaciones(uuidPlanta: string): Promise<Observacion[]> {
  return repo.listarPorPlanta(uuidPlanta, await idUsuarioActual());
}
