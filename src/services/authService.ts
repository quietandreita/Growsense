import AsyncStorage from '@react-native-async-storage/async-storage';
import { DatosEdicion, DatosRegistro, Usuario } from '../models/usuarios';
import { peticion } from './api';

const CLAVE_SESION = 'usuario_sesion';

// 1.1.1 Registrar usuario
export async function registrarUsuario(datos: DatosRegistro) {
  await peticion('/registro', 'POST', datos);
}

// 1.1.2 Iniciar sesión 
export async function iniciarSesion(correo: string, contrasena: string): Promise<Usuario> {
  const usuario: Usuario = await peticion('/login', 'POST', { correo, contrasena });
  await AsyncStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
  return usuario;
}

// 1.1.3 Editar información
export async function editarUsuario(id: number, datos: DatosEdicion) {
  await peticion(`/usuarios/${id}`, 'PUT', datos);

  // Actualiza la sesión guardada
  const actual = await obtenerSesion();
  if (actual) {
    const actualizado = { ...actual, ...datos };
    await AsyncStorage.setItem(CLAVE_SESION, JSON.stringify(actualizado));
  }
}

// 1.1.4 Cerrar sesión
export async function cerrarSesion() {
  await AsyncStorage.removeItem(CLAVE_SESION);
}

// 1.1.5 Recuperar contraseña
export async function recuperarContrasena(correo: string, nuevaContrasena: string) {
  await peticion('/recuperar', 'POST', { correo, nuevaContrasena });
}

// Regresa el usuario guardado y nulo si no hay sesión
export async function obtenerSesion(): Promise<Usuario | null> {
  const texto = await AsyncStorage.getItem(CLAVE_SESION);
  return texto ? JSON.parse(texto) : null;
}
