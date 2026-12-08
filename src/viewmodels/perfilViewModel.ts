import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Usuario } from '../models/usuarios';
import { cerrarSesion as cerrarSesionService, obtenerSesion } from '../services/authService';
import { listarCuidados } from '../services/cuidadoService';
import { guardarNotificacionesActivas, notificacionesActivas } from '../services/notificacionService';
import { listarPlantas } from '../services/plantaService';
import { listarTodosLosRecordatorios } from '../services/recordatorioService';
import { confirmar } from './dialogos';

// ViewModel de la pestaña Perfil
export function usePerfilViewModel() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [plantas, setPlantas] = useState(0);
  const [cuidados, setCuidados] = useState(0);
  const [recordatorios, setRecordatorios] = useState(0);
  const [notificaciones, setNotificaciones] = useState(true);
  const [error, setError] = useState('');

  // lee la sesión y cuenta lo que tiene el usuario, todo desde SQLite
  const cargar = useCallback(async () => {
    try {
      setUsuario(await obtenerSesion());
      setNotificaciones(await notificacionesActivas());

      const lista = await listarPlantas();
      setPlantas(lista.length);

      let total = 0;
      for (const planta of lista) {
        total += (await listarCuidados(planta.uuid)).length;
      }
      setCuidados(total);

      const todos = await listarTodosLosRecordatorios();
      setRecordatorios(todos.filter((r) => r.activo).length);
      setError('');
    } catch (e: any) {
      setError(e.message);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const alternarNotificaciones = async (activas: boolean) => {
    setNotificaciones(activas);
    await guardarNotificacionesActivas(activas);
  };

  const cerrarSesion = async () => {
    const acepto = await confirmar('Cerrar sesión', '¿Seguro que quieres cerrar sesión?', 'Cerrar sesión');
    if (!acepto) return;
    await cerrarSesionService();
    router.replace('/login');
  };

  return {
    nombre: usuario ? `${usuario.nombre} ${usuario.apellido}`.trim() : '',
    correo: usuario?.correo ?? '',
    plantas,
    cuidados,
    recordatorios,
    notificaciones,
    error,
    alternarNotificaciones,
    irAEditar: () => router.push('/editar_perfil'),
    irACambiarContrasena: () => router.push('/recuperar_contra'),
    cerrarSesion,
  };
}
