import * as Crypto from 'expo-crypto';
import * as localRepo from '../database/usuarioLocalRepository';
import { DatosEdicion, DatosRegistro, Usuario } from '../models/usuarios';
import { esErrorDeRed, peticion } from './api';
import StorageService, { StorageKeys } from './storageService';

// CUENTAS LOCALES, cuando no hay conexión con el servidor, la cuenta se crea y se valida
// en el propio celular Esa cuenta vive solo en este celular, no se sincroniza
// Su id es negativo, así se distingue de las cuentas del servidor

const ROL_USUARIO = 2; // igual que en el servidor, 1 ADMIN, 2 USUARIO

export function esCuentaLocal(usuario: { id_usuario: number }): boolean {
  return usuario.id_usuario < 0;
}

function limpiarCorreo(correo: string): string {
  return correo.trim().toLowerCase();
}

// La contraseña no se guarda tal cual, se guarda su huella, mezclada con una sal propia
async function huella(contrasena: string, sal: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, sal + contrasena);
}

function aUsuario(fila: localRepo.FilaUsuarioLocal): Usuario {
  return {
    id_usuario: fila.id_usuario,
    id_rol: ROL_USUARIO,
    nombre: fila.nombre,
    apellido: fila.apellido,
    correo: fila.correo,
  };
}

// 1 1 1 Registrar usuario
// Regresa true si la cuenta se creó solo en este celular, porque no había conexión
export async function registrarUsuario(datos: DatosRegistro): Promise<boolean> {
  try {
    await peticion('/registro', 'POST', datos);
    return false;
  } catch (error) {
    if (!esErrorDeRed(error)) throw error; // el servidor respondió, por ejemplo correo repetido

    const correo = limpiarCorreo(datos.correo);
    if (await localRepo.buscarPorCorreo(correo)) {
      throw new Error('Ese correo ya está registrado en este celular');
    }
    const sal = Crypto.randomUUID();
    await localRepo.crear(
      { nombre: datos.nombre, apellido: datos.apellido, correo },
      await huella(datos.contrasena, sal),
      sal
    );
    return true;
  }
}

// 1 1 2 Iniciar sesión, guarda al usuario en el celular
// Primero se intenta con el servidor, si no se puede, se busca una cuenta local
export async function iniciarSesion(correo: string, contrasena: string): Promise<Usuario> {
  try {
    const usuario: Usuario = await peticion('/login', 'POST', { correo, contrasena });
    await StorageService.setItem(StorageKeys.SESION, usuario);
    return usuario;
  } catch (error) {
    const local = await localRepo.buscarPorCorreo(limpiarCorreo(correo));
    if (local && local.contrasena_hash === (await huella(contrasena, local.sal))) {
      const usuario = aUsuario(local);
      await StorageService.setItem(StorageKeys.SESION, usuario);
      return usuario;
    }
    if (esErrorDeRed(error)) {
      throw new Error('Sin conexión con el servidor y no hay una cuenta en este celular con esos datos');
    }
    throw error;
  }
}

// 1 1 3 Editar información
export async function editarUsuario(id: number, datos: DatosEdicion) {
  if (id < 0) {
    // cuenta local, solo se cambia en el celular
    const correo = limpiarCorreo(datos.correo);
    const otra = await localRepo.buscarPorCorreo(correo);
    if (otra && otra.id_usuario !== id) throw new Error('Ese correo ya está registrado en este celular');
    await localRepo.actualizarDatos(id, { nombre: datos.nombre, apellido: datos.apellido, correo });
    datos = { ...datos, correo };
  } else {
    await peticion(`/usuarios/${id}`, 'PUT', datos);
  }

  // Actualizamos también la sesión guardada
  const actual = await obtenerSesion();
  if (actual) {
    await StorageService.setItem(StorageKeys.SESION, { ...actual, ...datos });
  }
}

// 1 1 4 Cerrar sesión
export async function cerrarSesion() {
  await StorageService.removeItem(StorageKeys.SESION);
}

// 1 1 5 Recuperar contraseña
export async function recuperarContrasena(correo: string, nuevaContrasena: string) {
  try {
    await peticion('/recuperar', 'POST', { correo, nuevaContrasena });
  } catch (error) {
    // Si la cuenta es de este celular, se cambia aquí
    const local = await localRepo.buscarPorCorreo(limpiarCorreo(correo));
    if (!local) throw error;
    const sal = Crypto.randomUUID();
    await localRepo.cambiarContrasena(local.id_usuario, await huella(nuevaContrasena, sal), sal);
  }
}

// Regresa el usuario guardado, o null si no hay sesión
// Funciona sin internet, la sesión vive en el celular
export async function obtenerSesion(): Promise<Usuario | null> {
  return StorageService.getItem<Usuario>(StorageKeys.SESION);
}
