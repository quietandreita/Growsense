import { useState } from 'react';
import { iniciarSesion } from '../services/authService';

export function useLoginViewModel() {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // Regresa true si el login salió bien
  const entrar = async (): Promise<boolean> => {
    if (!correo || !contrasena) {
      setError('Escribe tu correo y contraseña');
      return false;
    }

    try {
      setCargando(true);
      setError('');
      await iniciarSesion(correo, contrasena);
      return true;
    } catch (e: any) {
      setError(e.message);
      return false;
    } finally {
      setCargando(false);
    }
  };

  return { correo, setCorreo, contrasena, setContrasena, cargando, error, entrar };
}
