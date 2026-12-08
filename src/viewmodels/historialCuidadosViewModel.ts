import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { etiquetaTipo } from '../models/cuidados';
import { eliminarCuidado, listarCuidados } from '../services/cuidadoService';
import { alTerminarSincronizacion } from '../services/syncService';
import { avisar, confirmar } from './dialogos';

// cuidado listo para mostrarse en el historial
export interface ItemCuidado {
  uuid: string;
  tipo: string;
  tipoTexto: string;
  fecha: string;
  notas: string;
}

export function useHistorialCuidadosViewModel() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // uuid de la planta
  const [items, setItems] = useState<ItemCuidado[]>([]);
  const [error, setError] = useState('');

  // lee el historial de SQLite, ya viene ordenado por fecha
  const cargar = useCallback(async () => {
    try {
      const cuidados = await listarCuidados(id);
      setItems(
        cuidados.map((c) => ({
          uuid: c.uuid,
          tipo: c.tipo,
          tipoTexto: etiquetaTipo(c.tipo),
          fecha: c.fecha_cuidado,
          notas: c.descripcion ?? '',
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

  // pide confirmación antes de eliminar y luego actualiza el historial
  const eliminar = async (item: ItemCuidado) => {
    const acepto = await confirmar(
      'Eliminar cuidado',
      `¿Seguro que quieres eliminar el registro de ${item.tipoTexto} del ${item.fecha}?`,
      'Eliminar'
    );
    if (!acepto) return;

    try {
      await eliminarCuidado(item.uuid);
      await cargar();
      avisar('Listo', 'El registro fue eliminado');
    } catch (e: any) {
      setError(e.message);
    }
  };

  return {
    items,
    error,
    eliminar,
    irARegistrar: () => router.push({ pathname: '/nuevo_cuidado', params: { id } }),
    irAEditar: (uuid: string) => router.push({ pathname: '/editar_cuidado', params: { id: uuid } }),
  };
}
