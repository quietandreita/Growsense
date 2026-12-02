import { File } from 'expo-file-system';
import * as repo from '../database/plantaRepository';
import { FilaPlanta } from '../database/plantaRepository';
import { PlantaRemota } from '../models/plantas';
import { ItemCola, ResultadoSync } from '../models/sincronizacion';
import { esErrorDeRed, estadoHttp, peticion } from './api';
import { obtenerSesion } from './authService';
import { archivoFotoLocal } from './fotoService';

// La app siempre guarda primero en SQLite y anota el cambio en la cola y aquíse vacía esa cola cuando hay conexión
// Para subir se envía al servidor cada cambio pendiente
// Para bajar se descarga lo que hay en el servidor y se mezcla con SQLite
//  y Si se pierde la conexión a la mitad, lo que falta se queda en la cola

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

// Pide una sincronización y si ya hay una en curso, pide repetirla al terminar por si hubo cambios nuevos mientras tanto y regresa la misma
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

// Para usarla sin esperar el resultado después de guardar algo en el celular
export function sincronizarEnSegundoPlano(): void {
  sincronizar().catch(() => {});
}

export async function contarCambiosPendientes(): Promise<number> {
  const usuario = await obtenerSesion();
  return usuario ? repo.contarPendientes(usuario.id_usuario) : 0;
}

async function correr(): Promise<ResultadoSync> {
  let resultado: ResultadoSync = { exito: false, mensaje: '' };
  do {
    repetir = false;
    resultado = await ejecutarSincronizacion();
  } while (repetir); // si alguien pidió sincronizar mientras corría se vuelve a intentar
  // Se libera justo aquí sin esperar para que ninguna petición se pierda entre el ciclo y la salida
  enCurso = null;
  return resultado;
}

function mensajeDe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function ejecutarSincronizacion(): Promise<ResultadoSync> {
  try {
    const usuario = await obtenerSesion();
    if (!usuario) return { exito: false, mensaje: 'No hay una sesión activa' };
    const idUsuario = usuario.id_usuario;

    // Para subir los cambios pendientes
    const cola = await repo.obtenerCola(idUsuario);
    for (let i = 0; i < cola.length; i++) {
      const item = cola[i];

      // Si hay una edición más reciente de la misma planta esta ya no hace faltay esa es la que envia los datos actuales
      const hayEdicionMasReciente =
        item.operacion === 'EDITAR' &&
        cola.slice(i + 1).some((o) => o.uuid_planta === item.uuid_planta && o.operacion === 'EDITAR');
      if (hayEdicionMasReciente) {
        await repo.quitarDeCola(item.id);
        continue;
      }

      try {
        await enviarItem(item, idUsuario);
        await repo.quitarDeCola(item.id);
      } catch (error) {
        if (esErrorDeRed(error)) {
          // Si no hay conexión se detiene y el resto se queda en la cola
          return { exito: false, mensaje: 'Sin conexión con el servidor' };
        }
        // Si el servidor rechazó elcambio se queda en la cola y sigue con los demás
        await repo.registrarFallo(item.id, mensajeDe(error));
      }
    }

    // Para bajar lo que hay en el servidor
    const remotas: PlantaRemota[] = await peticion(`/plantas?id_usuario=${idUsuario}`, 'GET');
    await repo.guardarDesdeServidor(idUsuario, remotas);

    return { exito: true, mensaje: 'Sincronizado' };
  } catch (error) {
    return { exito: false, mensaje: mensajeDe(error) };
  }
}

// Envía un cambio de la cola al servidor
async function enviarItem(item: ItemCola, idUsuario: number): Promise<void> {
  const planta = await repo.obtenerFila(item.uuid_planta);
  if (!planta) return; // si ya no existe en el celular no hay nada que enviar

  if (item.operacion === 'ELIMINAR') {
    try {
      await peticion(`/plantas/${planta.uuid}?id_usuario=${idUsuario}`, 'DELETE');
    } catch (error) {
      if (estadoHttp(error) !== 404) throw error; // 404 si ya no estaba en el servidor
    }
    await repo.borrarDefinitivamente(planta.uuid);
    return;
  }

  // CREAR o EDITAR envía los datos actuales de la planta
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
    // Editar una planta que ya no existe en el servidor se ignora la bajada de datos la quita del celular
    if (!esNueva && estadoHttp(error) === 404) return;
    throw error;
  }
}

// Arma el formulario como FormData con los datos de la planta y si hace falta con su foto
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
