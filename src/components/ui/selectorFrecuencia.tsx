import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores } from '../../theme/colores';
import { fuenteTitulo } from '../../theme/fuentes';
import Icono from './icono';

interface Props {
  etiqueta: string;
  dias: number;
  onCambiar: (dias: number) => void;
}

// control con botones menos y más, para elegir cada cuántos días toca el cuidado
export default function SelectorFrecuencia({ etiqueta, dias, onCambiar }: Props) {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta.toUpperCase()}</Text>
      <View style={styles.fila}>
        <Pressable style={styles.boton} onPress={() => onCambiar(Math.max(1, dias - 1))}>
          <Icono nombre="remove" tamano={22} color={colores.verdeOscuro} />
        </Pressable>
        <View style={styles.valor}>
          <Text style={styles.texto}>{dias === 1 ? 'Cada día' : `Cada ${dias} días`}</Text>
        </View>
        <Pressable style={styles.boton} onPress={() => onCambiar(Math.min(365, dias + 1))}>
          <Icono nombre="add" tamano={22} color={colores.verdeOscuro} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { marginBottom: 16 },
  etiqueta: { fontSize: 12, color: colores.verde, marginBottom: 8, fontWeight: '600', letterSpacing: 0.8 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  boton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colores.crema,
    justifyContent: 'center',
    alignItems: 'center',
  },
  valor: { flex: 1, backgroundColor: colores.blanco, borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  texto: { fontSize: 18, color: colores.verdeOscuro, fontFamily: fuenteTitulo, fontWeight: '600' },
});
