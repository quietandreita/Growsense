import { useState } from 'react';
import { DatosPlanta, validarDatosPlanta } from '../models/plantas';
import { seleccionarFoto } from '../services/fotoService';
import { registrarPlanta } from '../services/plantaService';

export function useRegistrarPlantaViewModel() {
  const [datos, setDatos] = useState<DatosPlanta>({
    nombre: '',
    especie: '',
    fecha_adquisicion: '',
    descripcion: '',
    fotoNueva: '',
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const cambiar = (campo: keyof DatosPlanta, valor: string) => {
    setDatos((actual) => ({ ...actual, [campo]: valor }));
  };

  // Abre la galería y guarda la foto elegida
  const elegirFoto = async () => {
    const uri = await seleccionarFoto();
    if (uri) cambiar('fotoNueva', uri);
  };

  // Regresa true si la planta se guardó
  const guardar = async (): Promise<boolean> => {
    const mensaje = validarDatosPlanta(datos);
    if (mensaje !== '') {
      setError(mensaje);
      return false;
    }

    try {
      setCargando(true);
      setError('');
      await registrarPlanta(datos);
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
    fotoVista: datos.fotoNueva || null, // foto que se muestra en el formulario
    cargando,
    error,
    guardar,
  };
}
