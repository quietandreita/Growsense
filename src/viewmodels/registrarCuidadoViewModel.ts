import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { aOpcionesTipo, DatosCuidado, OpcionTipo, validarDatosCuidado, TipoCuidado } from '../models/cuidados';
import { fechaDeHoy } from '../models/fechas';
import { listarTipos, registrarCuidado } from '../services/cuidadoService';
import { avisar } from './dialogos';

export function useRegistrarCuidadoViewModel() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // uuid de la planta
  const [datos, setDatos] = useState<DatosCuidado>({
    id_tipo_cuidado: null,
    fecha_cuidado: fechaDeHoy(), // por defecto es hoy
    descripcion: '',
  });
  const [tipos, setTipos] = useState<TipoCuidado[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // los tipos de cuidado se leen de SQLite al abrir la pantalla
  useEffect(() => {
    listarTipos()
      .then(setTipos)
      .catch((e) => setError(e.message));
  }, []);

  const guardar = async () => {
    const mensaje = validarDatosCuidado(datos, tipos);
    if (mensaje !== '') {
      setError(mensaje);
      return;
    }

    try {
      setCargando(true);
      setError('');
      await registrarCuidado(id, datos);
      avisar('Listo', 'El cuidado fue registrado');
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
    setFecha: (texto: string) => setDatos((actual) => ({ ...actual, fecha_cuidado: texto })),
    setDescripcion: (texto: string) => setDatos((actual) => ({ ...actual, descripcion: texto })),
    cargando,
    error,
    guardar,
  };
}
