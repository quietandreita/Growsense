import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colores } from '../../theme/colores';
import Icono, { NombreIcono } from './icono';

interface Props extends TextInputProps {
  etiqueta: string;
  icono?: NombreIcono;
}

// campo blanco redondeado con la etiqueta en mayúsculas pequeñas arriba
export default function CustomInput({ etiqueta, icono, ...resto }: Props) {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta.toUpperCase()}</Text>
      <View style={styles.campo}>
        {icono && <Icono nombre={icono} tamano={20} color={colores.verdeSuave} />}
        <TextInput style={styles.input} placeholderTextColor={colores.verdeSuave} {...resto} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { marginBottom: 16 },
  etiqueta: { fontSize: 12, color: colores.verde, marginBottom: 8, fontWeight: '600', letterSpacing: 0.8 },
  campo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    paddingHorizontal: 16,
    backgroundColor: colores.blanco,
  },
  input: { flex: 1, paddingVertical: 14, fontSize: 16, color: colores.texto },
});
