import { useEffect, useState } from 'react';
import { DatosPlanta, validarDatosPlanta } from '../models/plantas';
import { fotoParaMostrar, seleccionarFoto } from '../services/fotoService';
import { editarPlanta, obtenerPlanta } from '../services/plantaService';

export function useEditarPlantaViewModel(uuid: string) {
  const [datos, setDatos] = useState<DatosPlanta>({
    nombre: '',
    especie: '',
    fecha_adquisicion: '',
    descripcion: '',
    fotoNueva: '',
  });
  const [fotoActual, setFotoActual] = useState<string | null>(null); // foto que ya tiene guardada
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // Al abrir la pantalla se llena el formulario con los datos actuales
  useEffect(() => {
    obtenerPlanta(uuid)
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
  }, [uuid]);

  const cambiar = (campo: keyof DatosPlanta, valor: string) => {
    setDatos((actual) => ({ ...actual, [campo]: valor }));
  };

  // Abre la galería y guarda la foto elegida
  const elegirFoto = async () => {
    const ubicacion = await seleccionarFoto();
    if (ubicacion) cambiar('fotoNueva', ubicacion);
  };

  // Regresa true si los cambios se guardaron
  const guardar = async (): Promise<boolean> => {
    const mensaje = validarDatosPlanta(datos);
    if (mensaje !== '') {
      setError(mensaje);
      return false;
    }

    try {
      setCargando(true);
      setError('');
      await editarPlanta(uuid, datos);
      return true;
    } catch (e: any) {
      setError(e.message);
      return false;
    } finally {
      setCargando(false);
    }
  };

  return {
    datos,
    cambiar,
    elegirFoto,
    // Si eligió una foto nueva se muestra esa si no, la que ya tenía
    fotoVista: datos.fotoNueva || fotoActual,
    cargando,
    error,
    guardar,
  };
}
