import { TipoCuidado } from './cuidados';
import { diasEntre, fechaDeHoy, sumarDias } from './fechas';

// Recordatorio tal como lo usa la app, viene de SQLite
export interface Recordatorio {
  uuid: string;
  uuid_planta: string;
  id_usuario: number;
  id_tipo_cuidado: number;
  tipo: string; // nombre del tipo, por ejemplo RIEGO
  frecuencia_dias: number; // cada cuántos días toca el cuidado
  activo: boolean; // false no genera notificaciones
  fecha_creacion: string; // AAAA MM DD
  ultima_fecha: string | null; // fecha del último cuidado válido de ese tipo, null si no hay
  proxima_fecha: string; // se CALCULA, última fecha frecuencia
  pendiente: boolean; // true tiene cambios que aún no se sincronizan
}

// Recordatorio tal como lo regresa el servidor
export interface RecordatorioRemoto {
  uuid: string;
  uuid_planta: string;
  id_tipo_cuidado: number;
  frecuencia_dias: number;
  activo: number | boolean; // MySQL lo regresa como 1 o 0
  fecha_creacion: string;
}

// Datos que el usuario escribe en el formulario
export interface DatosRecordatorio {
  id_tipo_cuidado: number | null; // null todavía no elige un tipo
  frecuencia_dias: string; // texto del campo, se convierte a número al validar
}

// Datos listos para guardar un recordatorio nuevo en SQLite
export interface NuevoRecordatorio {
  uuid: string;
  uuid_planta: string;
  id_usuario: number;
  id_tipo_cuidado: number;
  frecuencia_dias: number;
  fecha_creacion: string;
}

// 4 1 5 La próxima fecha fecha del último cuidado válido frecuencia
// Si la planta todavía no tiene cuidados de ese tipo, se cuenta desde que se creó el recordatorio
export function calcularProximaFecha(
  ultimaFecha: string | null,
  fechaCreacion: string,
  frecuenciaDias: number
): string {
  return sumarDias(ultimaFecha ?? fechaCreacion, frecuenciaDias);
}

// Texto para mostrar en pantalla, Hoy, En 3 días, Vencido hace 2 días
export function describirProximaFecha(proximaFecha: string): string {
  const dias = diasEntre(fechaDeHoy(), proximaFecha);
  if (dias === 0) return 'Hoy';
  if (dias === 1) return 'Mañana';
  if (dias > 1) return `En ${dias} días`;
  if (dias === -1) return 'Vencido desde ayer';
  return `Vencido hace ${-dias} días`;
}

// 
// Validación
// 

// Convierte el texto de la frecuencia en número Regresa null si no es un entero mayor a cero
export function frecuenciaDeTexto(texto: string): number | null {
  if (!/^\d+$/.test(texto.trim())) return null;
  const numero = Number(texto.trim());
  return numero > 0 && numero <= 365 ? numero : null;
}

// Se usa al programar y al editar Regresa el mensaje de error, o si todo está bien
export function validarDatosRecordatorio(datos: DatosRecordatorio, tipos: TipoCuidado[]): string {
  if (datos.id_tipo_cuidado === null || !tipos.some((t) => t.id === datos.id_tipo_cuidado)) {
    return 'Elige el cuidado que quieres recordar';
  }
  if (frecuenciaDeTexto(datos.frecuencia_dias) === null) {
    return 'La frecuencia debe ser un número entero de días, mayor a 0 (máximo 365)';
  }
  return '';
}

// texto de la frecuencia, por ejemplo cada día o cada 3 días
export function textoFrecuencia(dias: number): string {
  return dias === 1 ? 'Cada día' : `Cada ${dias} días`;
}

// recordatorio junto con el nombre de su planta, para la lista general
export interface RecordatorioConPlanta extends Recordatorio {
  nombre_planta: string;
}

// true cuando el cuidado ya toca, o ya venció
export function tocaAtender(proximaFecha: string): boolean {
  return diasEntre(fechaDeHoy(), proximaFecha) <= 0;
}
