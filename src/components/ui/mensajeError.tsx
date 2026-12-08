import { StyleSheet, Text, View } from 'react-native';
import { colores } from '../../theme/colores';
import Icono from './icono';

// muestra un error con su ícono, no dibuja nada si no hay texto
export default function MensajeError({ texto }: { texto: string }) {
  if (texto === '') return null;

  return (
    <View style={styles.contenedor}>
      <Icono nombre="alert-circle-outline" tamano={20} color={colores.error} />
      <Text style={styles.texto}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  texto: { flex: 1, color: colores.error },
});
