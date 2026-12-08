import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { aOpcionesTipo, DatosCuidado, OpcionTipo, TipoCuidado, validarDatosCuidado } from '../models/cuidados';
import { editarCuidado, listarTipos, obtenerCuidado } from '../services/cuidadoService';
import { avisar } from './dialogos';

export function useEditarCuidadoViewModel() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // uuid del cuidado
  const [datos, setDatos] = useState<DatosCuidado>({
    id_tipo_cuidado: null,
    fecha_cuidado: '',
    descripcion: '',
  });
  const [tipos, setTipos] = useState<TipoCuidado[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // al abrir la pantalla se llena el formulario con los datos actuales
  useEffect(() => {
    Promise.all([obtenerCuidado(id), listarTipos()])
      .then(([cuidado, listaTipos]) => {
        setTipos(listaTipos);
        setDatos({
          id_tipo_cuidado: cuidado.id_tipo_cuidado,
          fecha_cuidado: cuidado.fecha_cuidado,
          descripcion: cuidado.descripcion ?? '',
        });
      })
      .catch((e) => setError(e.message));
  }, [id]);

  const guardar = async () => {
    const mensaje = validarDatosCuidado(datos, tipos);
    if (mensaje !== '') {
      setError(mensaje);
      return;
    }

    try {
      setCargando(true);
      setError('');
      await editarCuidado(id, datos);
      avisar('Listo', 'El cuidado fue actualizado');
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
