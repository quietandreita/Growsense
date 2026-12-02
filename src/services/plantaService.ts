import * as Crypto from 'expo-crypto';
import * as repo from '../database/plantaRepository';
import { CambiosPlanta, DatosPlanta, Planta } from '../models/plantas';
import { obtenerSesion } from './authService';
import { borrarFotoLocal, guardarFotoLocal } from './fotoService';
import { sincronizarEnSegundoPlano } from './syncService';

// OFFLINE-FIRST todo se guarda y se lee en SQLite  en el celular, después de cada cambio se pide una sincronización en segundo plano
// si hay conexión se envía al servidor y si no se queda en la cola

async function idUsuarioActual(): Promise<number> {
  const usuario = await obtenerSesion();
  if (!usuario) throw new Error('No hay una sesión activa');
  return usuario.id_usuario;
}

// Convierte el texto del formulario en datos para guardar  y la cadena vacia pasa a null
function aCambios(datos: DatosPlanta): CambiosPlanta {
  return {
    nombre: datos.nombre.trim(),
    especie: datos.especie.trim() || null,
    descripcion: datos.descripcion.trim() || null,
    fecha_adquisicion: datos.fecha_adquisicion || null,
  };
}

// 2.1.1 Registrar planta
export async function registrarPlanta(datos: DatosPlanta): Promise<void> {
  const id_usuario = await idUsuarioActual();
  const uuid = Crypto.randomUUID(); // la planta se crea con su identificador sin esperar al servidor
  const foto_local = datos.fotoNueva !== '' ? await guardarFotoLocal(datos.fotoNueva, uuid) : null;

  await repo.insertar({ uuid, id_usuario, foto_local, ...aCambios(datos) });
  sincronizarEnSegundoPlano();
}

// 2.1.2 Consultar plantas se lee de SQLite
export async function listarPlantas(): Promise<Planta[]> {
  return repo.listar(await idUsuarioActual());
}

// 2.1.2 Consultar el detalle de una planta se lee de SQLite
export async function obtenerPlanta(uuid: string): Promise<Planta> {
  const planta = await repo.obtener(uuid, await idUsuarioActual());
  if (!planta) throw new Error('Planta no encontrada');
  return planta;
}

// 2.1.3 Editar planta
export async function editarPlanta(uuid: string, datos: DatosPlanta): Promise<void> {
  const id_usuario = await idUsuarioActual();
  const actual = await obtenerPlanta(uuid);
  const fotoNueva = datos.fotoNueva !== '' ? await guardarFotoLocal(datos.fotoNueva, uuid) : null;

  await repo.actualizar(uuid, id_usuario, aCambios(datos), fotoNueva);
  if (fotoNueva) borrarFotoLocal(actual.foto_local); // la foto anterior ya no se necesita
  sincronizarEnSegundoPlano();
}

// 2.1.4 Eliminar planta
export async function eliminarPlanta(uuid: string): Promise<void> {
  const id_usuario = await idUsuarioActual();
  const actual = await obtenerPlanta(uuid);

  await repo.eliminar(uuid, id_usuario);
  borrarFotoLocal(actual.foto_local);
  sincronizarEnSegundoPlano();
}
