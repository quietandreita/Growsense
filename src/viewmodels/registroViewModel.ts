import { useState } from 'react';
import { registrarUsuario } from '../services/authService';

export function useRegistroViewModel() {
  const [datos, setDatos] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    contrasena: '',
    confirmar: '',
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const cambiar = (campo: keyof typeof datos, valor: string) => {
    setDatos({ ...datos, [campo]: valor });
  };

  // Regresa true si el registro salió bien
  const registrar = async (): Promise<boolean> => {
    if (!datos.nombre || !datos.apellido || !datos.correo || !datos.contrasena) {
      setError('Completa todos los campos');
      return false;
    }
    if (!datos.correo.includes('@')) {
      setError('El correo no es válido');
      return false;
    }
    if (datos.contrasena.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return false;
    }
    if (datos.contrasena !== datos.confirmar) {
      setError('Las contraseñas no coinciden');
      return false;
    }

    try {
      setCargando(true);
      setError('');
      await registrarUsuario({
        nombre: datos.nombre,
        apellido: datos.apellido,
        correo: datos.correo,
        contrasena: datos.contrasena,
      });
      return true;
    } catch (e: any) {
      setError(e.message);
      return false;
    } finally {
      setCargando(false);
    }
  };

  return { datos, cambiar, cargando, error, registrar };
}
