import { useRouter } from 'expo-router';
import { useState } from 'react';
import { validarLogin } from '../models/usuarios';
import { iniciarSesion } from '../services/authService';

export function useLoginViewModel() {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const entrar = async () => {
    const mensaje = validarLogin(correo, contrasena);
    if (mensaje !== '') {
      setError(mensaje);
      return;
    }

    try {
      setCargando(true);
      setError('');
      await iniciarSesion(correo, contrasena);
      router.replace('/');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  return {
    correo,
    setCorreo,
    contrasena,
    setContrasena,
    cargando,
    error,
    entrar,
    irARecuperar: () => router.push('/recuperar_contra'),
    irARegistro: () => router.push('/registro'),
  };
}
