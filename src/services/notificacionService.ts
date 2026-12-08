import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import * as repo from '../database/recordatorioRepository';
import { etiquetaTipo } from '../models/cuidados';
import { obtenerSesion } from './authService';
import storage, { StorageKeys } from './storageService';

// 
// NOTIFICACIONES LOCALES, las programa el propio celular, no necesitan servidor
// 
// Idea sencilla, cada vez que algo cambia, se CANCELAN todas las notificaciones
// programadas y se vuelven a programar solo las de los recordatorios ACTIVOS
// Así un recordatorio desactivado, o de una planta eliminada deja de avisar
// 

const HORA_DEL_AVISO = 9; // las notificaciones llegan a las 9,00 am
const CANAL = 'recordatorios';

// Android necesita un canal para mostrar notificaciones
async function prepararCanal() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Recordatorios de cuidado',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

// El usuario puede apagar las notificaciones desde su perfil, por defecto están activas
export async function notificacionesActivas(): Promise<boolean> {
  const valor = await storage.getItem<boolean>(StorageKeys.NOTIFICACIONES);
  return valor !== false;
}

export async function guardarNotificacionesActivas(activas: boolean): Promise<void> {
  await storage.setItem(StorageKeys.NOTIFICACIONES, activas);
  await reprogramarNotificaciones(activas);
}

// Pide permiso para notificar, solo si todavía no se concedió Regresa true si hay permiso
async function hayPermiso(pedirlo: boolean): Promise<boolean> {
  const actual = await Notifications.getPermissionsAsync();
  if (actual.status === 'granted') return true;
  if (!pedirlo) return false;
  const respuesta = await Notifications.requestPermissionsAsync();
  return respuesta.status === 'granted';
}

// pedirPermiso true solo cuando el usuario acaba de programar o cambiar un recordatorio
// Nunca lanza errores, si algo falla con las notificaciones, la app sigue funcionando
export async function reprogramarNotificaciones(pedirPermiso = false): Promise<void> {
  try {
    const usuario = await obtenerSesion();
    if (!usuario) return;

    await prepararCanal();

    // Primero se cancela todo, así lo desactivado o eliminado ya no avisa
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (!(await notificacionesActivas())) return;
    if (!(await hayPermiso(pedirPermiso))) return;

    const recordatorios = await repo.listarParaAvisar(usuario.id_usuario);
    const ahora = new Date();

    for (const r of recordatorios) {
      const [anio, mes, dia] = r.proxima_fecha.split('-').map(Number);
      const momento = new Date(anio, mes - 1, dia, HORA_DEL_AVISO, 0, 0);

      // Solo se programan avisos futuros, los vencidos se ven en la pantalla de recordatorios
      if (momento.getTime() <= ahora.getTime()) continue;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'GrowSense 🌱',
          body: `Hoy toca ${etiquetaTipo(r.tipo).toLowerCase()} para: ${r.nombre_planta}`,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: momento,
          channelId: CANAL,
        },
      });
    }
  } catch {
    // Las notificaciones son un extra, no deben romper el guardado de datos
  }
}
