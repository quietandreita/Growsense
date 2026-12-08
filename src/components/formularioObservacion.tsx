import CustomButton from './ui/customButton';
import CustomInput from './ui/customInput';
import MensajeError from './ui/mensajeError';

interface Props {
  contenido: string;
  onCambiar: (texto: string) => void;
  error: string;
  cargando: boolean;
  onGuardar: () => void;
}

// formulario para escribir una observación, el texto no es obligatorio
export default function FormularioObservacion({ contenido, onCambiar, error, cargando, onGuardar }: Props) {
  return (
    <>
      <CustomInput
        etiqueta="Observación"
        icono="document-text-outline"
        placeholder="Cambios, problemas o notas importantes"
        value={contenido}
        onChangeText={onCambiar}
        multiline
        numberOfLines={6}
        textAlignVertical="top"
      />

      <MensajeError texto={error} />
      <CustomButton titulo="Guardar observación" icono="checkmark-circle-outline" onPress={onGuardar} cargando={cargando} />
    </>
  );
}
