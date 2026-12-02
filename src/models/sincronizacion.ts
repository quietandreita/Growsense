// Lo que se debe hacer en el servidor con una planta
export type Operacion = 'CREAR' | 'EDITAR' | 'ELIMINAR';

// Un elemento de la cola de sincronización (tabla cola_sync de SQLite)
export interface ItemCola {
  id: number;
  id_usuario: number;
  uuid_planta: string;
  operacion: Operacion;
  intentos: number;
  ultimo_error: string | null;
  fecha: string;
}

export interface ResultadoSync {
  exito: boolean;
  mensaje: string;
}
