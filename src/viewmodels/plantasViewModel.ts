import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Planta } from '../models/plantas';
import { listarPlantas } from '../services/plantaService';

// Lista de plantas de la pantalla principal
export function usePlantasViewModel() {
  const [plantas, setPlantas] = useState<Planta[]>([]);
  const [error, setError] = useState('');

  // Se ejecuta cada vez que la pantalla aparece, para que siempre esté actualizada
  useFocusEffect(
    useCallback(() => {
      listarPlantas()
        .then((lista) => {
          setPlantas(lista);
          setError('');
        })
        .catch((e) => setError(e.message));
    }, [])
  );

  return { plantas, error };
}
