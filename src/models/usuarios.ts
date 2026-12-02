// Usuario tal como lo regresa el servidor sin contraseña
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

export interface DatosEdicion {
  nombre: string;
  apellido: string;
  correo: string;
}
