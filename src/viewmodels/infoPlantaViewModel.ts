import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { etiquetaTipo } from '../models/cuidados';
import { diaYMes, fechaCorta } from '../models/fechas';
import { describirProximaFecha, textoFrecuencia } from '../models/recordatorios';
import { idTipoRiego, listarCuidados, registrarCuidadoDeHoy } from '../services/cuidadoService';
import { fotoParaMostrar } from '../services/fotoService';
import { eliminarPlanta, obtenerPlanta } from '../services/plantaService';
import { listarRecordatorios } from '../services/recordatorioService';
import { avisar, confirmar } from './dialogos';

// datos de la planta listos para mostrarse
export interface DetallePlanta {
  nombre: string;
  especie: string;
  fechaAdquisicion: string;
  notas: string;
  fotoUri: string | null;
  pendiente: boolean;
}

// los tres datos de resumen que se muestran debajo de la foto
export interface ResumenPlanta {
  proximoRiego: string;
  frecuencia: string;
  ultimoCuidado: string;
}

// cuidado reciente listo para mostrarse
export interface CuidadoReciente {
  uuid: string;
  tipo: string;
  tipoTexto: string;
  notas: string;
  fecha: string;
}

export function useInfoPlantaViewModel() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // uuid de la planta
  const [planta, setPlanta] = useState<DetallePlanta | null>(null);
  const [resumen, setResumen] = useState<ResumenPlanta>({ proximoRiego: '—', frecuencia: '—', ultimoCuidado: '—' });
  const [recientes, setRecientes] = useState<CuidadoReciente[]>([]);
  const [error, setError] = useState('');

  // lee la planta, sus recordatorios y sus cuidados de SQLite
  const cargar = useCallback(async () => {
    try {
      const p = await obtenerPlanta(id);
      setPlanta({
        nombre: p.nombre,
        especie: p.especie || 'Sin tipo',
        fechaAdquisicion: p.fecha_adquisicion || 'Sin especificar',
        notas: p.descripcion || 'Sin notas',
        fotoUri: fotoParaMostrar(p),
        pendiente: p.pendiente,
      });

      // el resumen sale del recordatorio de riego y del último cuidado registrado
      const riego = (await listarRecordatorios(id)).find((r) => r.tipo === 'RIEGO');
      const cuidados = (await listarCuidados(id)).sort((a, b) => b.fecha_cuidado.localeCompare(a.fecha_cuidado));
      setResumen({
        proximoRiego: riego ? describirProximaFecha(riego.proxima_fecha) : 'Sin programar',
        frecuencia: riego ? textoFrecuencia(riego.frecuencia_dias) : '—',
        ultimoCuidado: cuidados.length > 0 ? diaYMes(cuidados[0].fecha_cuidado) : '—',
      });
      setRecientes(
        cuidados.slice(0, 4).map((c) => ({
          uuid: c.uuid,
          tipo: c.tipo,
          tipoTexto: etiquetaTipo(c.tipo),
          notas: c.descripcion || 'Sin novedades',
          fecha: fechaCorta(c.fecha_cuidado),
        }))
      );
      setError('');
    } catch (e: any) {
      setError(e.message);
    }
  }, [id]);

  // se recarga cada vez que la pantalla aparece, así se ven los cambios después de editar
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  // registra un riego con la fecha de hoy, la próxima fecha del recordatorio se recorre sola
  const registrarRiegoHoy = async () => {
    try {
      const idRiego = await idTipoRiego();
      if (idRiego === null) throw new Error('No existe el tipo de cuidado Riego');
      await registrarCuidadoDeHoy(id, idRiego);
      await cargar();
    } catch (e: any) {
      setError(e.message);
    }
  };

  // pide confirmación antes de eliminar
  const eliminar = async () => {
    const acepto = await confirmar('Eliminar planta', `¿Seguro que quieres eliminar ${planta?.nombre}?`, 'Eliminar');
    if (!acepto) return;

    try {
      await eliminarPlanta(id);
      avisar('Listo', 'La planta fue eliminada');
      router.replace('/');
    } catch (e: any) {
      setError(e.message);
    }
  };

  return {
    planta,
    resumen,
    recientes,
    registrarRiegoHoy,
    error,
    eliminar,
    verHistorial: () => router.push({ pathname: '/historial_cuidados', params: { id } }),
    verRecordatorios: () => router.push({ pathname: '/recordatorios_planta', params: { id } }),
    verObservaciones: () => router.push({ pathname: '/observaciones', params: { id } }),
    editar: () => router.push({ pathname: '/editar_planta', params: { id } }),
  };
}
