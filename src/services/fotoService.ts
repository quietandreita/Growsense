import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { API_URL } from './api';

// Abre la galería del celular Regresa la ubicación de la foto, o null si cancelan
export async function seleccionarFoto(): Promise<string | null> {
  const resultado = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true, // permite recortar
    aspect: [4, 3],
    quality: 0.7, // reduce el peso de la imagen
  });

  if (resultado.canceled) return null;
  return resultado.assets[0].uri;
}

// Abre la cámara para tomar la foto en ese momento
// Regresa la ubicación de la foto, o null si cancelan
export async function tomarFoto(): Promise<string | null> {
  const permiso = await ImagePicker.requestCameraPermissionsAsync();
  if (!permiso.granted) {
    throw new Error('Sin permiso para usar la cámara, actívalo en los ajustes del celular');
  }

  const resultado = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    allowsEditing: true, // permite recortar
    aspect: [4, 3],
    quality: 0.7, // reduce el peso de la imagen
  });

  if (resultado.canceled) return null;
  return resultado.assets[0].uri;
}

// La foto elegida está en una carpeta temporal Aquí se copia a la carpeta permanente de la app
// para que siga existiendo aunque no haya internet Regresa SOLO el nombre del archivo
// la ruta completa puede cambiar entre actualizaciones de la app
export async function guardarFotoLocal(ubicacionTemporal: string, uuid: string): Promise<string> {
  const origen = new File(ubicacionTemporal);
  const extension = origen.extension || '.jpg';
  const nombre = `${uuid}-${Date.now()}${extension}`;
  await origen.copy(new File(Paths.document, nombre));
  return nombre;
}

// Regresa el archivo de una foto guardada en el celular, para enviarla al servidor
export function archivoFotoLocal(nombre: string): File {
  return new File(Paths.document, nombre);
}

export function borrarFotoLocal(nombre: string | null): void {
  if (!nombre) return;
  try {
    const archivo = new File(Paths.document, nombre);
    if (archivo.exists) archivo.delete();
  } catch {
    // si ya no existe, no pasa nada
  }
}

// Dirección de una foto guardada en el servidor
export function urlFoto(nombre: string | null): string | null {
  return nombre ? `${API_URL}/plantas/fotos/${nombre}` : null;
}

// Elige qué foto mostrar, primero la del celular, funciona sin internet
// y si no existe, la del servidor
export function fotoParaMostrar(planta: { foto_local: string | null; foto_remota: string | null }): string | null {
  if (planta.foto_local) {
    const archivo = new File(Paths.document, planta.foto_local);
    if (archivo.exists) return archivo.uri;
  }
  return urlFoto(planta.foto_remota);
}
