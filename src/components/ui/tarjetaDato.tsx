import { StyleSheet, Text, View } from 'react-native';
import { colores } from '../../theme/colores';
import Icono, { NombreIcono } from './icono';

interface Props {
  icono: NombreIcono;
  valor: string;
  etiqueta: string;
  tono?: 'verde' | 'crema'; // color de fondo de la tarjeta
}

// tarjeta pequeña con un ícono, un dato y su nombre
export default function TarjetaDato({ icono, valor, etiqueta, tono = 'verde' }: Props) {
  return (
    <View style={[styles.tarjeta, tono === 'crema' && styles.crema]}>
      <Icono nombre={icono} tamano={22} color={tono === 'crema' ? colores.naranja : colores.verde} />
      <Text style={styles.valor}>{valor}</Text>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    backgroundColor: colores.verdeClaro,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 6,
  },
  crema: { backgroundColor: colores.crema },
  valor: { fontSize: 15, fontWeight: '700', color: colores.verdeOscuro, textAlign: 'center' },
  etiqueta: { fontSize: 12, color: colores.textoSuave, textAlign: 'center' },
});
