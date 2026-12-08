import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { etiquetaTipo } from '../models/cuidados';
import { fechaCorta, fechaLarga } from '../models/fechas';
import { describirProximaFecha, RecordatorioConPlanta, textoFrecuencia } from '../models/recordatorios';
import { registrarCuidadoDeHoy } from '../services/cuidadoService';
import { cambiarEstado, listarTodosLosRecordatorios } from '../services/recordatorioService';
import { alTerminarSincronizacion } from '../services/syncService';

// recordatorio listo para mostrarse en la lista
export interface ItemRecordatorioGeneral {
  uuid: string;
  planta: string;
  tipo: string;
  detalle: string; // por ejemplo Riego, Cada 5 días
  proxima: string;
  activo: boolean;
}

// el cuidado que sigue, se muestra en la tarjeta grande de arriba
export interface ProximoCuidado {
  titulo: string; // por ejemplo Monstera, Riego
  detalle: string; // por ejemplo Hoy, 11 de septiembre, Cada 5 días
}

// ViewModel de la pestaña Recordatorios, junta los recordatorios de todas las plantas
export function useRecordatoriosGeneralViewModel() {
  const router = useRouter();
  const [recordatorios, setRecordatorios] = useState<RecordatorioConPlanta[]>([]);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      setRecordatorios(await listarTodosLosRecordatorios());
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
  useEffect(() => alTerminarSincronizacion(cargar), [cargar]);

  // el más próximo entre los activos, la lista ya viene ordenada por fecha
  const siguiente = recordatorios.find((r) => r.activo) ?? null;
  const proximo: ProximoCuidado | null = siguiente
    ? {
        titulo: `${siguiente.nombre_planta} · ${etiquetaTipo(siguiente.tipo)}`,
        detalle: `${describirProximaFecha(siguiente.proxima_fecha)}, ${fechaLarga(siguiente.proxima_fecha)} · ${textoFrecuencia(siguiente.frecuencia_dias)}`,
      }
    : null;

  // Marcar hecho registra el cuidado con la fecha de hoy, así el recordatorio se recorre solo
  const marcarHecho = async () => {
    if (!siguiente) return;
    try {
      await registrarCuidadoDeHoy(siguiente.uuid_planta, siguiente.id_tipo_cuidado);
      await cargar();
    } catch (e: any) {
      setError(e.message);
    }
  };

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

  const items: ItemRecordatorioGeneral[] = recordatorios.map((r) => ({
    uuid: r.uuid,
    planta: r.nombre_planta,
    tipo: r.tipo,
    detalle: `${etiquetaTipo(r.tipo)} · ${textoFrecuencia(r.frecuencia_dias)}`,
    proxima: `Próximo: ${fechaCorta(r.proxima_fecha)}`,
    activo: r.activo,
  }));

  return {
    proximo,
    items,
    error,
    marcarHecho,
    alternarEstado,
    irAModificar: (uuid: string) => router.push({ pathname: '/editar_recordatorio', params: { id: uuid } }),
  };
}
