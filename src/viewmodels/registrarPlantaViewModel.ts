import { useRouter } from 'expo-router';
import { useState } from 'react';
import { DatosPlanta, validarDatosPlanta } from '../models/plantas';
import { seleccionarFoto, tomarFoto } from '../services/fotoService';
import { idTipoRiego } from '../services/cuidadoService';
import { registrarPlanta } from '../services/plantaService';
import { programarRecordatorio } from '../services/recordatorioService';
import { avisar, elegirOrigenFoto } from './dialogos';

export function useRegistrarPlantaViewModel() {
  const router = useRouter();
  const [datos, setDatos] = useState<DatosPlanta>({
    nombre: '',
    especie: '',
    fecha_adquisicion: '',
    descripcion: '',
    fotoNueva: '',
  });
  const [frecuencia, setFrecuencia] = useState(7); // cada cuántos días se riega
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const cambiar = (campo: keyof DatosPlanta, valor: string) => {
    setDatos((actual) => ({ ...actual, [campo]: valor }));
  };

  // pregunta si se toma la foto o se elige de la galería, y guarda la que resulte
  const elegirFoto = async () => {
    const origen = await elegirOrigenFoto();
    if (!origen) return;
    try {
      const uri = origen === 'camara' ? await tomarFoto() : await seleccionarFoto();
      if (uri) cambiar('fotoNueva', uri);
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
      const uuid = await registrarPlanta(datos);

      // con la frecuencia elegida se programa el recordatorio de riego de la planta
      const idRiego = await idTipoRiego();
      if (idRiego !== null) {
        await programarRecordatorio(uuid, { id_tipo_cuidado: idRiego, frecuencia_dias: String(frecuencia) });
      }
      avisar('Listo', 'Tu planta fue registrada');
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
    fotoVista: datos.fotoNueva || null,
    frecuencia,
    cambiarFrecuencia: setFrecuencia,
    cargando,
    error,
    guardar,
  };
}
