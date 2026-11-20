import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

interface Props {
  titulo: string;
  onPress: () => void;
  cargando?: boolean;
  secundario?: boolean; // botón sin relleno
}

export default function CustomButton({ titulo, onPress, cargando, secundario }: Props) {
  return (
    <Pressable
      style={[styles.boton, secundario && styles.secundario]}
      onPress={onPress}
      disabled={cargando} 
      >
      {cargando ? (
        <ActivityIndicator color={secundario ? '#2f7d3b' : '#fff'} />
      ) : (
        <Text style={[styles.texto, secundario && styles.textoSecundario]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    backgroundColor: '#2f7d3b',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  secundario: { backgroundColor: 'transparent' },
  texto: { color: '#fff', fontSize: 16, fontWeight: '600' },
  textoSecundario: { color: '#2f7d3b' },
});


