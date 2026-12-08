import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { fechaParaMostrar } from '../models/observaciones';
import { listarObservaciones } from '../services/observacionService';
import { alTerminarSincronizacion } from '../services/syncService';

// observación lista para mostrarse en la lista
export interface ItemObservacion {
  uuid: string;
  contenido: string;
  fecha: string;
  pendiente: boolean;
}

export function useHistorialObservacionesViewModel() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // uuid de la planta
  const [items, setItems] = useState<ItemObservacion[]>([]);
  const [error, setError] = useState('');

  // lee de SQLite solo las observaciones de esta planta
  const cargar = useCallback(async () => {
    try {
      const observaciones = await listarObservaciones(id);
      setItems(
        observaciones.map((o) => ({
          uuid: o.uuid,
          contenido: o.contenido !== '' ? o.contenido : 'Sin contenido',
          fecha: fechaParaMostrar(o.fecha_creacion),
          pendiente: o.pendiente,
        }))
      );
      setError('');
    } catch (e: any) {
      setError(e.message);
    }
  }, [id]);

  // cada vez que la pantalla aparece, y cuando termina una sincronización
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );
  useEffect(() => alTerminarSincronizacion(cargar), [cargar]);

  return {
    items,
    error,
    irARegistrar: () => router.push({ pathname: '/nueva_observacion', params: { id } }),
  };
}
