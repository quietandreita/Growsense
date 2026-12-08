import { useRouter } from 'expo-router';
import { useState } from 'react';
import { validarRecuperacion } from '../models/usuarios';
import { recuperarContrasena } from '../services/authService';
import { avisar } from './dialogos';

export function useRecuperarContraViewModel() {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const recuperar = async () => {
    const mensaje = validarRecuperacion(correo, nueva, confirmar);
    if (mensaje !== '') {
      setError(mensaje);
      return;
    }

    try {
      setCargando(true);
      setError('');
      await recuperarContrasena(correo, nueva);
      avisar('Listo', 'Tu contraseña fue actualizada');
      router.replace('/login');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  return { correo, setCorreo, nueva, setNueva, confirmar, setConfirmar, cargando, error, recuperar };
}
