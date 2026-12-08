import { Image, StyleSheet, View } from 'react-native';
import { colores } from '../../theme/colores';
import Icono from './icono';

interface Props {
  uri: string | null;
  grande?: boolean; // grande en la lista, más pequeña en las demás pantallas
}

// muestra la foto de la planta, o un recuadro con un ícono si no tiene
export default function FotoPlanta({ uri, grande }: Props) {
  const estilo = grande ? styles.grande : styles.pequena;

  if (uri) {
    return <Image source={{ uri }} style={estilo} />;
  }

  return (
    <View style={[estilo, styles.vacia]}>
      <Icono nombre="leaf" tamano={grande ? 32 : 24} color={colores.verde} />
    </View>
  );
}

const styles = StyleSheet.create({
  pequena: { width: 56, height: 56, borderRadius: 16 },
  grande: { width: 72, height: 72, borderRadius: 18 },
  vacia: { backgroundColor: colores.verdeClaro, justifyContent: 'center', alignItems: 'center' },
});
