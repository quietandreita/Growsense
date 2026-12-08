import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { DatosPlanta, validarDatosPlanta } from '../models/plantas';
import { fotoParaMostrar, seleccionarFoto } from '../services/fotoService';
import { editarPlanta, obtenerPlanta } from '../services/plantaService';
import { avisar } from './dialogos';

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

  const elegirFoto = async () => {
    const ubicacion = await seleccionarFoto();
    if (ubicacion) cambiar('fotoNueva', ubicacion);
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
