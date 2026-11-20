export interface Planta {
  id_planta: number;
  id_usuario: number;
  nombre: string;
  especie: string | null;
  descripcion: string | null;
  fecha_adquisicion: string | null; 
}

// Datos que el usuario escribe en el formulario 
export interface DatosPlanta {
  nombre: string;
  especie: string;
  fecha_adquisicion: string;
  descripcion: string;
}

// Se usa al registrar y al editar, regresa el mensaje de error, o '' si todo está bien.
export function validarDatosPlanta(datos: DatosPlanta): string {
  if (datos.nombre.trim() === '') {
    return 'El nombre de la planta es obligatorio';
  }

  if (datos.fecha_adquisicion !== '') {
    const formatoValido = /^\d{4}-\d{2}-\d{2}$/.test(datos.fecha_adquisicion);
    if (!formatoValido || isNaN(Date.parse(datos.fecha_adquisicion))) {
      return 'La fecha debe tener el formato AAAA-MM-DD (ej. 2026-09-05)';
    }
  }

  return '';
}
