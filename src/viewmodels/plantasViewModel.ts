import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Planta } from '../models/plantas';
import { listarPlantas } from '../services/plantaService';
import { alTerminarSincronizacion } from '../services/syncService';

// Lista de plantas de la pantalla principal que se lee de SQLite
export function usePlantasViewModel() {
  const [plantas, setPlantas] = useState<Planta[]>([]);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      setPlantas(await listarPlantas());
      setError('');
    } catch (e: any) {
      setError(e.message);
    }
  }, []);

  // Cada vez que la pantalla aparece, la lista se vuelve a leer
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  // Y cuando termina una sincronización también podría traer cambios del servidor
  useEffect(() => alTerminarSincronizacion(cargar), [cargar]);

  return { plantas, error };
}
