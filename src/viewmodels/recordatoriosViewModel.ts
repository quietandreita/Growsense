import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { etiquetaTipo } from '../models/cuidados';
import { Recordatorio, describirProximaFecha, textoFrecuencia } from '../models/recordatorios';
import { cambiarEstado, listarRecordatorios } from '../services/recordatorioService';
import { alTerminarSincronizacion } from '../services/syncService';

// recordatorio listo para mostrarse
export interface ItemRecordatorio {
  uuid: string;
  tipo: string;
  tipoTexto: string;
  frecuencia: string;
  activo: boolean;
  estado: string;
  proxima: string;
}

export function useRecordatoriosViewModel() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // uuid de la planta
  const [recordatorios, setRecordatorios] = useState<Recordatorio[]>([]);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      setRecordatorios(await listarRecordatorios(id));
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

  // activar o desactivar se aplica de inmediato y la lista muestra el estado actual
  const alternarEstado = async (uuid: string) => {
    const actual = recordatorios.find((r) => r.uuid === uuid);
    if (!actual) return;

    try {
      await cambiarEstado(uuid, !actual.activo);
      await cargar();
    } catch (e: any) {
      setError(e.message);
    }
  };

  // los recordatorios se preparan para que la vista solo los dibuje
  const items: ItemRecordatorio[] = recordatorios.map((r) => ({
    uuid: r.uuid,
    tipo: r.tipo,
    tipoTexto: etiquetaTipo(r.tipo),
    frecuencia: textoFrecuencia(r.frecuencia_dias),
    activo: r.activo,
    estado: r.activo ? 'Activo' : 'Desactivado, sin avisos',
    proxima: `${r.proxima_fecha}, ${describirProximaFecha(r.proxima_fecha)}`,
  }));

  return {
    items,
    error,
    alternarEstado,
    irAProgramar: () => router.push({ pathname: '/nuevo_recordatorio', params: { id } }),
    irAModificar: (uuid: string) => router.push({ pathname: '/editar_recordatorio', params: { id: uuid } }),
  };
}
