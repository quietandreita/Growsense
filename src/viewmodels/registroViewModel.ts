import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FormularioRegistro, validarRegistro } from '../models/usuarios';
import { registrarUsuario } from '../services/authService';
import { avisar } from './dialogos';

export function useRegistroViewModel() {
  const router = useRouter();
  const [datos, setDatos] = useState<FormularioRegistro>({
    nombre: '',
    apellido: '',
    correo: '',
    contrasena: '',
    confirmar: '',
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const cambiar = (campo: keyof FormularioRegistro, valor: string) => {
    setDatos({ ...datos, [campo]: valor });
  };

  const registrar = async () => {
    const mensaje = validarRegistro(datos);
    if (mensaje !== '') {
      setError(mensaje);
      return;
    }

    try {
      setCargando(true);
      setError('');
      const local = await registrarUsuario({
        nombre: datos.nombre,
        apellido: datos.apellido,
        correo: datos.correo,
        contrasena: datos.contrasena,
      });
      avisar(
        'Listo',
        local
          ? 'Sin conexión, tu cuenta fue creada solo en este celular, ya puedes iniciar sesión'
          : 'Tu cuenta fue creada, ya puedes iniciar sesión'
      );
      router.replace('/login');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  return { datos, cambiar, cargando, error, registrar };
}
