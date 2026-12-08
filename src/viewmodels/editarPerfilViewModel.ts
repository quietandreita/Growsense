import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { DatosEdicion, Usuario, validarEdicion } from '../models/usuarios';
import { editarUsuario, obtenerSesion } from '../services/authService';
import { avisar } from './dialogos';

export function useEditarPerfilViewModel() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [datos, setDatos] = useState<DatosEdicion>({ nombre: '', apellido: '', correo: '' });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // al abrir la pantalla se llenan los campos con los datos actuales
  useEffect(() => {
    obtenerSesion().then((u) => {
      if (u) {
        setUsuario(u);
        setDatos({ nombre: u.nombre, apellido: u.apellido, correo: u.correo });
      }
    });
  }, []);

  const cambiar = (campo: keyof DatosEdicion, valor: string) => {
    setDatos({ ...datos, [campo]: valor });
  };

  const guardar = async () => {
    if (!usuario) return;

    const mensaje = validarEdicion(datos);
    if (mensaje !== '') {
      setError(mensaje);
      return;
    }

    try {
      setCargando(true);
      setError('');
      await editarUsuario(usuario.id_usuario, datos);
      avisar('Listo', 'Tu información fue actualizada');
      router.back();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  return { datos, cambiar, cargando, error, guardar };
}
