import { DatosCuidado, OpcionTipo } from '../models/cuidados';
import CustomButton from './ui/customButton';
import CustomInput from './ui/customInput';
import MensajeError from './ui/mensajeError';
import SelectorTipo from './ui/selectorTipo';

interface Props {
  datos: DatosCuidado;
  opciones: OpcionTipo[];
  onElegirTipo: (id: number) => void;
  onCambiarFecha: (texto: string) => void;
  onCambiarDescripcion: (texto: string) => void;
  error: string;
  cargando: boolean;
  textoBoton: string;
  onGuardar: () => void;
}

// mismo formulario para registrar y para editar un cuidado
export default function FormularioCuidado({
  datos,
  opciones,
  onElegirTipo,
  onCambiarFecha,
  onCambiarDescripcion,
  error,
  cargando,
  textoBoton,
  onGuardar,
}: Props) {
  return (
    <>
      <SelectorTipo etiqueta="Tipo de cuidado *" opciones={opciones} elegido={datos.id_tipo_cuidado} onElegir={onElegirTipo} />
      <CustomInput
        etiqueta="Fecha del cuidado *"
        icono="calendar-outline"
        placeholder="AAAA-MM-DD"
        value={datos.fecha_cuidado}
        onChangeText={onCambiarFecha}
        keyboardType="numbers-and-punctuation"
      />
      <CustomInput
        etiqueta="Notas"
        icono="create-outline"
        placeholder="Cantidad de agua, producto usado"
        value={datos.descripcion}
        onChangeText={onCambiarDescripcion}
        multiline
        numberOfLines={3}
        textAlignVertical="top"
      />

      <MensajeError texto={error} />
      <CustomButton titulo={textoBoton} icono="checkmark-circle-outline" onPress={onGuardar} cargando={cargando} />
    </>
  );
}
