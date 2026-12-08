// Lo que se debe hacer en el servidor con una planta o un cuidado
export type Operacion = 'CREAR' | 'EDITAR' | 'ELIMINAR';

// Un elemento de la cola de plantas, tabla cola sync de SQLite
export interface ItemCola {
  id: number;
  id_usuario: number;
  uuid_planta: string;
  operacion: Operacion;
  intentos: number;
  ultimo_error: string | null;
  fecha: string;
}

// Un elemento de la cola de cuidados, tabla cola cuidados de SQLite
export interface ItemColaCuidado {
  id: number;
  id_usuario: number;
  uuid_cuidado: string;
  operacion: Operacion;
  intentos: number;
  ultimo_error: string | null;
  fecha: string;
}

// Un elemento de la cola de recordatorios, tabla cola recordatorios de SQLite
export interface ItemColaRecordatorio {
  id: number;
  id_usuario: number;
  uuid_recordatorio: string;
  operacion: Operacion;
  intentos: number;
  ultimo_error: string | null;
  fecha: string;
}

export interface ResultadoSync {
  exito: boolean;
  mensaje: string;
}

// Un elemento de la cola de observaciones, tabla cola observaciones de SQLite
// Las observaciones solo se crean, por eso la operación siempre es CREAR
export interface ItemColaObservacion {
  id: number;
  id_usuario: number;
  uuid_observacion: string;
  operacion: Operacion;
  intentos: number;
  ultimo_error: string | null;
  fecha: string;
}
