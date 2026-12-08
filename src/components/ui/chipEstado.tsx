import { StyleSheet, Text, View } from 'react-native';
import { colores } from '../../theme/colores';
import IconoTipoCuidado from './iconoTipoCuidado';

interface Props {
  texto: string;
  tipo: string; // tipo de cuidado, decide el ícono
  urgente: boolean; // true cuando el cuidado ya toca o ya venció, se pinta de rosa
}

// etiqueta pequeña, por ejemplo Riego, Hoy
export default function ChipEstado({ texto, tipo, urgente }: Props) {
  const color = urgente ? colores.rosaOscuro : colores.verde;
  return (
    <View style={[styles.chip, urgente && styles.urgente]}>
      <IconoTipoCuidado tipo={tipo} tamano={13} color={color} />
      <Text style={[styles.texto, { color }]}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor: colores.verdeClaro,
    borderRadius: 14,
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginTop: 6,
  },
  urgente: { backgroundColor: colores.rosaClaro },
  texto: { fontSize: 12, fontWeight: '600' },
});
