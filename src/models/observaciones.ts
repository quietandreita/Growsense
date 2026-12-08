// Observación tal como la usa la app, viene de la base de datos local SQLite
export interface Observacion {
  uuid: string; // identificador único que crea el celular
  uuid_planta: string; // planta a la que pertenece
  id_usuario: number;
  contenido: string; // puede estar vacío
  fecha_creacion: string; // formato AAAA MM DD HH MM SS
  pendiente: boolean; // true todavía no se sincroniza
}

// Observación tal como la regresa el servidor
export interface ObservacionRemota {
  uuid: string;
  uuid_planta: string;
  contenido: string;
  fecha_creacion: string;
}

// Observación nueva lista para guardar en SQLite
export interface NuevaObservacion {
  uuid: string;
  uuid_planta: string;
  id_usuario: number;
  contenido: string;
  fecha_creacion: string;
}

export const LIMITE_OBSERVACION = 500;

// regresa el mensaje de error, o texto vacío si todo está bien
// el contenido no es obligatorio, solo se revisa que no sea demasiado largo
export function validarObservacion(contenido: string): string {
  if (contenido.trim().length > LIMITE_OBSERVACION) {
    return `La observación no puede tener más de ${LIMITE_OBSERVACION} caracteres`;
  }
  return '';
}

// la fecha se muestra como AAAA MM DD HH MM sin los segundos
export function fechaParaMostrar(fechaCreacion: string): string {
  return fechaCreacion.slice(0, 16);
}
