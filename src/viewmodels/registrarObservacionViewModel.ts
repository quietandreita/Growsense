import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { validarObservacion } from '../models/observaciones';
import { registrarObservacion } from '../services/observacionService';
import { avisar } from './dialogos';

export function useRegistrarObservacionViewModel() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // uuid de la planta
  const [contenido, setContenido] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const guardar = async () => {
    const mensaje = validarObservacion(contenido);
    if (mensaje !== '') {
      setError(mensaje);
      return;
    }

    try {
      setCargando(true);
      setError('');
      await registrarObservacion(id, contenido);
      avisar('Listo', 'La observación fue registrada');
      router.back();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  return { contenido, setContenido, cargando, error, guardar };
}
