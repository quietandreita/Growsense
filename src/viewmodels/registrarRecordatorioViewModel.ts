import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { aOpcionesTipo, OpcionTipo, TipoCuidado } from '../models/cuidados';
import { DatosRecordatorio, validarDatosRecordatorio } from '../models/recordatorios';
import { listarTipos } from '../services/cuidadoService';
import { programarRecordatorio } from '../services/recordatorioService';
import { avisar } from './dialogos';

export function useRegistrarRecordatorioViewModel() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // uuid de la planta
  const [datos, setDatos] = useState<DatosRecordatorio>({ id_tipo_cuidado: null, frecuencia_dias: '' });
  const [tipos, setTipos] = useState<TipoCuidado[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    listarTipos()
      .then(setTipos)
      .catch((e) => setError(e.message));
  }, []);

  const guardar = async () => {
    const mensaje = validarDatosRecordatorio(datos, tipos);
    if (mensaje !== '') {
      setError(mensaje);
      return;
    }

    try {
      setCargando(true);
      setError('');
      await programarRecordatorio(id, datos);
      avisar('Listo', 'El recordatorio fue programado');
      router.back();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  const opciones: OpcionTipo[] = aOpcionesTipo(tipos);

  return {
    datos,
    opciones,
    elegirTipo: (idTipo: number) => setDatos((actual) => ({ ...actual, id_tipo_cuidado: idTipo })),
    setFrecuencia: (texto: string) => setDatos((actual) => ({ ...actual, frecuencia_dias: texto })),
    tipoFijo: false,
    cargando,
    error,
    guardar,
  };
}
