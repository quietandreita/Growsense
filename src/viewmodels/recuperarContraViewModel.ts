import { useState } from 'react';
import { recuperarContrasena } from '../services/authService';

export function useRecuperarContraViewModel() {
  const [correo, setCorreo] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const recuperar = async (): Promise<boolean> => {
    if (!correo || !nueva) {
      setError('Completa todos los campos');
      return false;
    }
    if (nueva.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return false;
    }
    if (nueva !== confirmar) {
      setError('Las contraseñas no coinciden');
      return false;
    }

    try {
      setCargando(true);
      setError('');
      await recuperarContrasena(correo, nueva);
      return true;
    } catch (e: any) {
      setError(e.message);
      return false;
    } finally {
      setCargando(false);
    }
  };

  return { correo, setCorreo, nueva, setNueva, confirmar, setConfirmar, cargando, error, recuperar };
}
