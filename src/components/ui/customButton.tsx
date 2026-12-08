import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colores } from '../../theme/colores';
import Icono, { NombreIcono } from './icono';

interface Props {
  titulo: string;
  onPress: () => void;
  icono?: NombreIcono;
  cargando?: boolean;
  secundario?: boolean; // botón blanco para acciones menos importantes
  peligro?: boolean; // botón con borde rosa, para cerrar sesión o eliminar
}

export default function CustomButton({ titulo, onPress, icono, cargando, secundario, peligro }: Props) {
  const colorTexto = peligro ? colores.rosaOscuro : secundario ? colores.verdeOscuro : colores.blanco;

  return (
    <Pressable
      style={[styles.boton, secundario && styles.secundario, peligro && styles.peligro]}
      onPress={onPress}
      disabled={cargando}
    >
      {cargando ? (
        <ActivityIndicator color={colorTexto} />
      ) : (
        <View style={styles.fila}>
          {icono && <Icono nombre={icono} tamano={20} color={colorTexto} />}
          <Text style={[styles.texto, { color: colorTexto }]}>{titulo}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    backgroundColor: colores.verdeOscuro,
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 12,
  },
  secundario: { backgroundColor: colores.blanco, borderWidth: 1, borderColor: colores.borde },
  peligro: { backgroundColor: colores.blanco, borderWidth: 1, borderColor: colores.rosa },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  texto: { fontSize: 16, fontWeight: '600' },
});
