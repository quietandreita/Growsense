import { Image, StyleSheet, Text, View } from 'react-native';

interface Props {
  uri: string | null;
  grande?: boolean; // grande = detalle y formulario, pequeña = lista
}

// Muestra la foto de la planta, o un recuadro con un ícono si no tiene
export default function FotoPlanta({ uri, grande }: Props) {
  const estilo = grande ? styles.grande : styles.pequena;

  if (uri) {
    return <Image source={{ uri }} style={estilo} />;
  }

  return (
    <View style={[estilo, styles.vacia]}>
      <Text style={grande ? styles.iconoGrande : styles.icono}>🌿</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pequena: { width: 56, height: 56, borderRadius: 10 },
  grande: { width: '100%', height: 200, borderRadius: 16, marginBottom: 8 },
  vacia: { backgroundColor: '#e3eee3', justifyContent: 'center', alignItems: 'center' },
  icono: { fontSize: 24 },
  iconoGrande: { fontSize: 48 },
});
