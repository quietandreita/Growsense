// usuario tal como lo regresa el servidor, sin contraseña
export interface Usuario {
  id_usuario: number;
  id_rol: number;
  nombre: string;
  apellido: string;
  correo: string;
}

export interface DatosRegistro {
  nombre: string;
  apellido: string;
  correo: string;
  contrasena: string;
}

// datos del formulario de registro, incluye la confirmación de la contraseña
export interface FormularioRegistro extends DatosRegistro {
  confirmar: string;
}

export interface DatosEdicion {
  nombre: string;
  apellido: string;
  correo: string;
}

// todas las validaciones regresan el mensaje de error, o texto vacío si todo está bien

export function validarLogin(correo: string, contrasena: string): string {
  if (!correo || !contrasena) return 'Escribe tu correo y contraseña';
  return '';
}

export function validarRegistro(datos: FormularioRegistro): string {
  if (!datos.nombre || !datos.apellido || !datos.correo || !datos.contrasena) {
    return 'Completa todos los campos';
  }
  if (!datos.correo.includes('@')) return 'El correo no es válido';
  if (datos.contrasena.length < 6) return 'La contraseña debe tener al menos 6 caracteres';
  if (datos.contrasena !== datos.confirmar) return 'Las contraseñas no coinciden';
  return '';
}

export function validarEdicion(datos: DatosEdicion): string {
  if (!datos.nombre || !datos.apellido || !datos.correo) return 'Completa todos los campos';
  if (!datos.correo.includes('@')) return 'El correo no es válido';
  return '';
}

export function validarRecuperacion(correo: string, nueva: string, confirmar: string): string {
  if (!correo || !nueva) return 'Completa todos los campos';
  if (nueva.length < 6) return 'La contraseña debe tener al menos 6 caracteres';
  if (nueva !== confirmar) return 'Las contraseñas no coinciden';
  return '';
}
