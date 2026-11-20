import { useState } from 'react';
import { DatosPlanta, validarDatosPlanta } from '../models/plantas';
import { registrarPlanta } from '../services/plantaService';

export function useRegistrarPlantaViewModel() {
  const [datos, setDatos] = useState<DatosPlanta>({
    nombre: '',
    especie: '',
    fecha_adquisicion: '',
    descripcion: '',
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const cambiar = (campo: keyof DatosPlanta, valor: string) => {
    setDatos({ ...datos, [campo]: valor });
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

  return { datos, cambiar, cargando, error, guardar };
}
