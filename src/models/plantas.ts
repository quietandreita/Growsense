// Planta como la usa la app de la base de datos local SQLite
export interface Planta {
  uuid: string; // identificador único que crea el celular
  id_usuario: number;
  nombre: string;
  especie: string | null;
  descripcion: string | null;
  fecha_adquisicion: string | null;
  foto_local: string | null; // nombre del archivo que se guarda en el celular
  foto_remota: string | null; // nombre del archivo que se guarda en el servidor
  pendiente: boolean; // es true tiene cambios que aún no se sincronizan
}


// Planta como la regresa el servidor
export interface PlantaRemota {
  uuid: string;
  id_usuario: number;
  nombre: string;
  especie: string | null;
  descripcion: string | null;
  fecha_adquisicion: string | null;
  foto: string | null;
}

// Datos que el usuario escribe en el formulario
export interface DatosPlanta {
  nombre: string;
  especie: string;
  fecha_adquisicion: string;
  descripcion: string;
  fotoNueva: string; // ubicación temporal de la foto recién elegida '' si no eligió ninguna
}

// Datos listos para guardar una planta nueva en SQLite
export interface NuevaPlanta {
  uuid: string;
  id_usuario: number;
  nombre: string;
  especie: string | null;
  descripcion: string | null;
  fecha_adquisicion: string | null;
  foto_local: string | null;
}

// Datos que cambian al editar una planta
export interface CambiosPlanta {
  nombre: string;
  especie: string | null;
  descripcion: string | null;
  fecha_adquisicion: string | null;
}

// Se usa al registrar y al editar, regresa el mensaje de error, o '' si todo está bien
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
