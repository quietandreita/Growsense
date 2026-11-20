import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Planta } from '../models/plantas';
import { eliminarPlanta, obtenerPlanta } from '../services/plantaService';

export function useInfoPlantaViewModel(idPlanta: number) {
  const [planta, setPlanta] = useState<Planta | null>(null);
  const [error, setError] = useState('');

  // Se recarga cada vez que la pantalla aparece
  useFocusEffect(
    useCallback(() => {
      obtenerPlanta(idPlanta)
        .then((p) => {
          setPlanta(p);
          setError('');
        })
        .catch((e) => setError(e.message));
    }, [idPlanta])
  );

  // Regresa true si se eliminó
  const eliminar = async (): Promise<boolean> => {
    try {
      await eliminarPlanta(idPlanta);
      return true;
    } catch (e: any) {
      setError(e.message);
      return false;
    }
  };

  return { planta, error, eliminar };
}
