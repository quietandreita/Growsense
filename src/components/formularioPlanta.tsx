import { Pressable, StyleSheet, Text } from 'react-native';
import { DatosPlanta } from '../models/plantas';
import CustomButton from './ui/customButton';
import CustomInput from './ui/customInput';
import FotoPlanta from './ui/fotoPlanta';

interface Props {
  datos: DatosPlanta;
  cambiar: (campo: keyof DatosPlanta, valor: string) => void;
  fotoUri: string | null;
  onElegirFoto: () => void;
  error: string;
  cargando: boolean;
  textoBoton: string;
  onGuardar: () => void;
}

// Mismo formulario para registrar y para editar una planta
export default function FormularioPlanta({
  datos,
  cambiar,
  fotoUri,
  onElegirFoto,
  error,
  cargando,
  textoBoton,
  onGuardar,
}: Props) {
  return (
    <>
      <Pressable onPress={onElegirFoto}>
        <FotoPlanta uri={fotoUri} grande />
        <Text style={styles.textoFoto}>
          {fotoUri ? 'Toca para cambiar la fotografía' : 'Toca para agregar una fotografía'}
        </Text>
      </Pressable>

      <CustomInput
        etiqueta="Nombre de la planta *"
        placeholder="Ej. Monstera Deliciosa"
        value={datos.nombre}
        onChangeText={(t) => cambiar('nombre', t)}
      />
      <CustomInput
        etiqueta="Especie"
        placeholder="Ej. Monstera deliciosa"
        value={datos.especie}
        onChangeText={(t) => cambiar('especie', t)}
      />
      <CustomInput
        etiqueta="Fecha de adquisición"
        placeholder="AAAA-MM-DD"
        value={datos.fecha_adquisicion}
        onChangeText={(t) => cambiar('fecha_adquisicion', t)}
        keyboardType="numbers-and-punctuation"
      />
      <CustomInput
        etiqueta="Notas"
        placeholder="Ubicación, cuidados especiales..."
        value={datos.descripcion}
        onChangeText={(t) => cambiar('descripcion', t)}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <CustomButton titulo={textoBoton} onPress={onGuardar} cargando={cargando} />
    </>
  );
}

const styles = StyleSheet.create({
  textoFoto: { textAlign: 'center', color: '#5f7a63', marginBottom: 16 },
  error: { color: '#b3261e', marginBottom: 8 },
});
