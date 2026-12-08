import { DatosPlanta } from '../models/plantas';
import CustomButton from './ui/customButton';
import CustomInput from './ui/customInput';
import CajaFoto from './ui/cajaFoto';
import ChipsOpciones from './ui/chipsOpciones';
import MensajeError from './ui/mensajeError';
import SelectorFrecuencia from './ui/selectorFrecuencia';

// tipos de planta que se pueden elegir, se guardan en el campo especie
const TIPOS_DE_PLANTA = ['Interior', 'Tropical', 'Suculenta', 'Cactus', 'Orquídea', 'Helecho'];

interface Props {
  datos: DatosPlanta;
  cambiar: (campo: keyof DatosPlanta, valor: string) => void;
  fotoUri: string | null;
  onElegirFoto: () => void;
  frecuencia?: number; // solo al registrar, cada cuántos días se riega
  onCambiarFrecuencia?: (dias: number) => void;
  error: string;
  cargando: boolean;
  textoBoton: string;
  onGuardar: () => void;
}

// mismo formulario para registrar y para editar una planta
export default function FormularioPlanta({
  datos,
  cambiar,
  fotoUri,
  onElegirFoto,
  frecuencia,
  onCambiarFrecuencia,
  error,
  cargando,
  textoBoton,
  onGuardar,
}: Props) {
  return (
    <>
      <CajaFoto uri={fotoUri} onPress={onElegirFoto} />

      <CustomInput
        etiqueta="Nombre de la planta"
        placeholder="Ej Monstera Deliciosa"
        value={datos.nombre}
        onChangeText={(t) => cambiar('nombre', t)}
      />
      <ChipsOpciones
        etiqueta="Tipo de planta"
        opciones={TIPOS_DE_PLANTA}
        elegida={datos.especie}
        onElegir={(opcion) => cambiar('especie', opcion)}
      />
      {frecuencia !== undefined && onCambiarFrecuencia && (
        <SelectorFrecuencia etiqueta="Frecuencia de riego" dias={frecuencia} onCambiar={onCambiarFrecuencia} />
      )}
      <CustomInput
        etiqueta="Fecha de adquisición"
        placeholder="AAAA-MM-DD"
        value={datos.fecha_adquisicion}
        onChangeText={(t) => cambiar('fecha_adquisicion', t)}
        keyboardType="numbers-and-punctuation"
      />
      <CustomInput
        etiqueta="Observaciones"
        placeholder="Notas sobre la planta, ubicación, cuidados especiales"
        value={datos.descripcion}
        onChangeText={(t) => cambiar('descripcion', t)}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <MensajeError texto={error} />
      <CustomButton titulo={textoBoton} onPress={onGuardar} cargando={cargando} />
    </>
  );
}
