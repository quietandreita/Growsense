import { DatosPlanta, Planta } from '../models/plantas';
import { peticion } from './api';
import { obtenerSesion } from './authService';

// Cada petición lleva el id del usuario con sesión, para que el servidor solo devuelva o modifique plantas de ese usuario.
async function idUsuarioActual(): Promise<number> {
  const usuario = await obtenerSesion();
  if (!usuario) throw new Error('No hay una sesión activa');
  return usuario.id_usuario;
}

// 2.1.1 Registrar planta
export async function registrarPlanta(datos: DatosPlanta) {
  const id_usuario = await idUsuarioActual();
  await peticion('/plantas', 'POST', { ...datos, id_usuario });
}

// 2.1.2 Consultar plantas
export async function listarPlantas(): Promise<Planta[]> {
  const id = await idUsuarioActual();
  return peticion(`/plantas?id_usuario=${id}`, 'GET');
}

// 2.1.2 Consultar el detalle de una planta
export async function obtenerPlanta(idPlanta: number): Promise<Planta> {
  const id = await idUsuarioActual();
  return peticion(`/plantas/${idPlanta}?id_usuario=${id}`, 'GET');
}

// 2.1.3 Editar planta
export async function editarPlanta(idPlanta: number, datos: DatosPlanta) {
  const id_usuario = await idUsuarioActual();
  await peticion(`/plantas/${idPlanta}`, 'PUT', { ...datos, id_usuario });
}

// 2.1.4 Eliminar planta
export async function eliminarPlanta(idPlanta: number) {
  const id = await idUsuarioActual();
  await peticion(`/plantas/${idPlanta}?id_usuario=${id}`, 'DELETE');
}
