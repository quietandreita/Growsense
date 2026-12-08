// funciones para trabajar con fechas en formato AAAA MM DD
// se usan en plantas, cuidados y recordatorios

function aTexto(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

// fecha de hoy según la hora del celular
export function fechaDeHoy(): string {
  return aTexto(new Date());
}

// revisa que la fecha exista de verdad, por ejemplo el 31 de febrero no existe
export function fechaExiste(fecha: string): boolean {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const real = new Date(Date.UTC(anio, mes - 1, dia));
  return real.getUTCFullYear() === anio && real.getUTCMonth() === mes - 1 && real.getUTCDate() === dia;
}

// suma días a una fecha, JavaScript se encarga de pasar al mes o año siguiente
export function sumarDias(fecha: string, dias: number): string {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return aTexto(new Date(anio, mes - 1, dia + dias));
}

// cuántos días hay de una fecha a otra, es negativo si la segunda ya pasó
export function diasEntre(desde: string, hasta: string): number {
  const [a1, m1, d1] = desde.split('-').map(Number);
  const [a2, m2, d2] = hasta.split('-').map(Number);
  const milisegundosPorDia = 24 * 60 * 60 * 1000;
  return Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1)) / milisegundosPorDia);
}

// fecha y hora actual según el celular, formato AAAA MM DD HH MM SS
export function fechaHoraActual(): string {
  const ahora = new Date();
  const hora = String(ahora.getHours()).padStart(2, '0');
  const minutos = String(ahora.getMinutes()).padStart(2, '0');
  const segundos = String(ahora.getSeconds()).padStart(2, '0');
  return `${aTexto(ahora)} ${hora}:${minutos}:${segundos}`;
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_LARGOS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

// fecha corta con año, por ejemplo 6 sep 2026
export function fechaCorta(fecha: string): string {
  const [anio, mes, dia] = fecha.slice(0, 10).split('-').map(Number);
  return `${dia} ${MESES[mes - 1]} ${anio}`;
}

// día y mes con dos dígitos, por ejemplo 06 sep
export function diaYMes(fecha: string): string {
  const [, mes, dia] = fecha.slice(0, 10).split('-').map(Number);
  return `${String(dia).padStart(2, '0')} ${MESES[mes - 1]}`;
}

// fecha larga sin año, por ejemplo 11 de septiembre
export function fechaLarga(fecha: string): string {
  const [, mes, dia] = fecha.slice(0, 10).split('-').map(Number);
  return `${dia} de ${MESES_LARGOS[mes - 1]}`;
}
