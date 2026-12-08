import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { aOpcionesTipo, OpcionTipo, TipoCuidado } from '../models/cuidados';
import { DatosRecordatorio, validarDatosRecordatorio } from '../models/recordatorios';
import { listarTipos } from '../services/cuidadoService';
import { modificarRecordatorio, obtenerRecordatorio } from '../services/recordatorioService';
import { avisar } from './dialogos';

// solo se modifica la frecuencia, el tipo de cuidado queda fijo
export function useEditarRecordatorioViewModel() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // uuid del recordatorio
  const [datos, setDatos] = useState<DatosRecordatorio>({ id_tipo_cuidado: null, frecuencia_dias: '' });
  const [tipos, setTipos] = useState<TipoCuidado[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // al abrir la pantalla se llena el formulario con los datos actuales
  useEffect(() => {
    Promise.all([obtenerRecordatorio(id), listarTipos()])
      .then(([recordatorio, listaTipos]) => {
        setTipos(listaTipos);
        setDatos({
          id_tipo_cuidado: recordatorio.id_tipo_cuidado,
          frecuencia_dias: String(recordatorio.frecuencia_dias),
        });
      })
      .catch((e) => setError(e.message));
  }, [id]);

  const guardar = async () => {
    const mensaje = validarDatosRecordatorio(datos, tipos);
    if (mensaje !== '') {
      setError(mensaje);
      return;
    }

    try {
      setCargando(true);
      setError('');
      await modificarRecordatorio(id, datos.frecuencia_dias);
      avisar('Listo', 'El recordatorio fue actualizado');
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
    tipoFijo: true,
    cargando,
    error,
    guardar,
  };
}
