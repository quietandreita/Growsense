import { DatosEdicion, DatosRegistro, Usuario } from '../models/usuarios';
import { peticion } from './api';
import StorageService, { StorageKeys } from './storageService';

// 1.1.1 Registrar usuario
export async function registrarUsuario(datos: DatosRegistro) {
  await peticion('/registro', 'POST', datos);
}

// 1.1.2 Iniciar sesión guarda al usuario en el celular
export async function iniciarSesion(correo: string, contrasena: string): Promise<Usuario> {
  const usuario: Usuario = await peticion('/login', 'POST', { correo, contrasena });
  await StorageService.setItem(StorageKeys.SESION, usuario);
  return usuario;
}

// 1.1.3 Editar información
export async function editarUsuario(id: number, datos: DatosEdicion) {
  await peticion(`/usuarios/${id}`, 'PUT', datos);

  // Actualiza la sesión guardada
  const actual = await obtenerSesion();
  if (actual) {
    await StorageService.setItem(StorageKeys.SESION, { ...actual, ...datos });
  }
}

// 1.1.4 Cerrar sesión
export async function cerrarSesion() {
  await StorageService.removeItem(StorageKeys.SESION);
}

// 1.1.5 Recuperar contraseña
export async function recuperarContrasena(correo: string, nuevaContrasena: string) {
  await peticion('/recuperar', 'POST', { correo, nuevaContrasena });
}

// Regresa el usuario guardado y nulo si no hay sesión y funciona sin internet porque la sesion está guardada en el celular
export async function obtenerSesion(): Promise<Usuario | null> {
  return StorageService.getItem<Usuario>(StorageKeys.SESION);
}
