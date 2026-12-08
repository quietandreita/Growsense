import { fechaDeHoy, fechaExiste } from './fechas';

// Tipo de cuidado, riego, fertilización Se guarda en SQLite y se actualiza desde el servidor
export interface TipoCuidado {
  id: number;
  nombre: string;
}

// Cuidado tal como lo usa la app, viene de la base de datos local SQLite
export interface Cuidado {
  uuid: string; // identificador único que crea el celular
  uuid_planta: string; // planta a la que pertenece
  id_usuario: number;
  id_tipo_cuidado: number;
  tipo: string; // nombre del tipo, por ejemplo RIEGO
  fecha_cuidado: string; // formato AAAA MM DD
  descripcion: string | null;
  pendiente: boolean; // true tiene cambios que aún no se sincronizan
}

// Cuidado tal como lo regresa el servidor
export interface CuidadoRemoto {
  uuid: string;
  uuid_planta: string;
  id_tipo_cuidado: number;
  fecha_cuidado: string;
  descripcion: string | null;
}

// Datos que el usuario escribe en el formulario
export interface DatosCuidado {
  id_tipo_cuidado: number | null; // null todavía no elige un tipo
  fecha_cuidado: string;
  descripcion: string;
}

// Datos listos para guardar un cuidado nuevo en SQLite
export interface NuevoCuidado {
  uuid: string;
  uuid_planta: string;
  id_usuario: number;
  id_tipo_cuidado: number;
  fecha_cuidado: string;
  descripcion: string | null;
}

// Datos que cambian al editar un cuidado
export interface CambiosCuidado {
  id_tipo_cuidado: number;
  fecha_cuidado: string;
  descripcion: string | null;
}

// Se usa al registrar y al editar Regresa el mensaje de error, o si todo está bien
export function validarDatosCuidado(datos: DatosCuidado, tipos: TipoCuidado[]): string {
  // El tipo de cuidado debe ser uno de los que existen
  if (datos.id_tipo_cuidado === null || !tipos.some((t) => t.id === datos.id_tipo_cuidado)) {
    return 'Elige un tipo de cuidado válido';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha_cuidado) || !fechaExiste(datos.fecha_cuidado)) {
    return 'La fecha debe existir y tener el formato AAAA-MM-DD (ej. 2026-09-05)';
  }

  // Comparar textos AAAA MM DD funciona igual que comparar fechas
  if (datos.fecha_cuidado > fechaDeHoy()) {
    return 'La fecha no puede ser posterior a la fecha actual';
  }

  return '';
}

// Nombre del tipo listo para mostrar en pantalla, en la base se guarda en mayúsculas y sin acentos
export function etiquetaTipo(nombre: string): string {
  if (nombre === 'FERTILIZACION') return 'Fertilización';
  return nombre.charAt(0) + nombre.slice(1).toLowerCase();
}

// opción lista para mostrar en el selector de tipo, con su texto bonito
export interface OpcionTipo {
  id: number;
  tipo: string;
  texto: string;
}

export function aOpcionesTipo(tipos: TipoCuidado[]): OpcionTipo[] {
  return tipos.map((t) => ({ id: t.id, tipo: t.nombre, texto: etiquetaTipo(t.nombre) }));
}
