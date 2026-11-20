import { useEffect, useState } from 'react';
import { Usuario } from '../models/usuarios';
import { editarUsuario, obtenerSesion } from '../services/authService';

export function useEditarPerfilViewModel() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [datos, setDatos] = useState({ nombre: '', apellido: '', correo: '' });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // Al abrir la pantalla, se llenan los campos con los datos actuales
  useEffect(() => {
    obtenerSesion().then((u) => {
      if (u) {
        setUsuario(u);
        setDatos({ nombre: u.nombre, apellido: u.apellido, correo: u.correo });
      }
    });
  }, []);

  const cambiar = (campo: keyof typeof datos, valor: string) => {
    setDatos({ ...datos, [campo]: valor });
  };

  const guardar = async (): Promise<boolean> => {
    if (!usuario) return false;
    if (!datos.nombre || !datos.apellido || !datos.correo) {
      setError('Completa todos los campos');
      return false;
    }
    if (!datos.correo.includes('@')) {
      setError('El correo no es válido');
      return false;
    }

    try {
      setCargando(true);
      setError('');
      await editarUsuario(usuario.id_usuario, datos);
      return true;
    } catch (e: any) {
      setError(e.message);
      return false;
    } finally {
      setCargando(false);
    }
  };

  return { datos, cambiar, cargando, error, guardar };
}
