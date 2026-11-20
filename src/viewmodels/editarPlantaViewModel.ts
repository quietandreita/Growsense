import { useEffect, useState } from 'react';
import { DatosPlanta, validarDatosPlanta } from '../models/plantas';
import { editarPlanta, obtenerPlanta } from '../services/plantaService';

export function useEditarPlantaViewModel(idPlanta: number) {
  const [datos, setDatos] = useState<DatosPlanta>({
    nombre: '',
    especie: '',
    fecha_adquisicion: '',
    descripcion: '',
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // Al abrir la pantalla, llenamos el formulario con los datos actuales
  useEffect(() => {
    obtenerPlanta(idPlanta)
      .then((p) =>
        setDatos({
          nombre: p.nombre,
          especie: p.especie ?? '',
          fecha_adquisicion: p.fecha_adquisicion ?? '',
          descripcion: p.descripcion ?? '',
        })
      )
      .catch((e) => setError(e.message));
  }, [idPlanta]);

  const cambiar = (campo: keyof DatosPlanta, valor: string) => {
    setDatos({ ...datos, [campo]: valor });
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
      await editarPlanta(idPlanta, datos);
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
