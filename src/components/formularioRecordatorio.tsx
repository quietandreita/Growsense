import { DatosRecordatorio } from '../models/recordatorios';
import { OpcionTipo } from '../models/cuidados';
import CustomButton from './ui/customButton';
import CustomInput from './ui/customInput';
import MensajeError from './ui/mensajeError';
import SelectorTipo from './ui/selectorTipo';

interface Props {
  datos: DatosRecordatorio;
  opciones: OpcionTipo[];
  tipoFijo: boolean;
  onElegirTipo: (id: number) => void;
  onCambiarFrecuencia: (texto: string) => void;
  error: string;
  cargando: boolean;
  textoBoton: string;
  onGuardar: () => void;
}

// mismo formulario para programar y para modificar un recordatorio
export default function FormularioRecordatorio({
  datos,
  opciones,
  tipoFijo,
  onElegirTipo,
  onCambiarFrecuencia,
  error,
  cargando,
  textoBoton,
  onGuardar,
}: Props) {
  return (
    <>
      <SelectorTipo
        etiqueta="Tipo de cuidado *"
        opciones={opciones}
        elegido={datos.id_tipo_cuidado}
        bloqueado={tipoFijo}
        onElegir={onElegirTipo}
      />
      <CustomInput
        etiqueta="Cada cuántos días *"
        icono="repeat-outline"
        placeholder="Ej 7"
        value={datos.frecuencia_dias}
        onChangeText={onCambiarFrecuencia}
        keyboardType="number-pad"
      />

      <MensajeError texto={error} />
      <CustomButton titulo={textoBoton} icono="checkmark-circle-outline" onPress={onGuardar} cargando={cargando} />
    </>
  );
}
