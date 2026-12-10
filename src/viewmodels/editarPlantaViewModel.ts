import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { DatosPlanta, validarDatosPlanta } from '../models/plantas';
import { fotoParaMostrar, seleccionarFoto, tomarFoto } from '../services/fotoService';
import { editarPlanta, obtenerPlanta } from '../services/plantaService';
import { avisar, elegirOrigenFoto } from './dialogos';

export function useEditarPlantaViewModel() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // uuid de la planta
  const [datos, setDatos] = useState<DatosPlanta>({
    nombre: '',
    especie: '',
    fecha_adquisicion: '',
    descripcion: '',
    fotoNueva: '',
  });
  const [fotoActual, setFotoActual] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // al abrir la pantalla se llena el formulario con los datos actuales
  useEffect(() => {
    obtenerPlanta(id)
      .then((p) => {
        setDatos({
          nombre: p.nombre,
          especie: p.especie ?? '',
          fecha_adquisicion: p.fecha_adquisicion ?? '',
          descripcion: p.descripcion ?? '',
          fotoNueva: '',
        });
        setFotoActual(fotoParaMostrar(p));
      })
      .catch((e) => setError(e.message));
  }, [id]);

  const cambiar = (campo: keyof DatosPlanta, valor: string) => {
    setDatos((actual) => ({ ...actual, [campo]: valor }));
  };

  // pregunta si se toma la foto o se elige de la galería
  const elegirFoto = async () => {
    const origen = await elegirOrigenFoto();
    if (!origen) return;
    try {
      const ubicacion = origen === 'camara' ? await tomarFoto() : await seleccionarFoto();
      if (ubicacion) cambiar('fotoNueva', ubicacion);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const guardar = async () => {
    const mensaje = validarDatosPlanta(datos);
    if (mensaje !== '') {
      setError(mensaje);
      return;
    }

    try {
      setCargando(true);
      setError('');
      await editarPlanta(id, datos);
      avisar('Listo', 'Los cambios fueron guardados');
      router.back();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  return {
    datos,
    cambiar,
    elegirFoto,
    // si eligió una foto nueva se muestra esa, si no la que ya tenía
    fotoVista: datos.fotoNueva || fotoActual,
    cargando,
    error,
    guardar,
  };
}
