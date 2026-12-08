import { Image, Pressable, StyleSheet, Text } from 'react-native';
import { colores } from '../../theme/colores';
import Icono from './icono';

interface Props {
  uri: string | null;
  onPress: () => void;
}

// recuadro con borde punteado para agregar o cambiar la foto de la planta
export default function CajaFoto({ uri, onPress }: Props) {
  return (
    <Pressable style={styles.caja} onPress={onPress}>
      {uri ? (
        <Image source={{ uri }} style={styles.imagen} />
      ) : (
        <>
          <Icono nombre="camera-outline" tamano={40} color={colores.verde} />
          <Text style={styles.titulo}>Agregar fotografía</Text>
          <Text style={styles.detalle}>Toca para seleccionar</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  caja: {
    height: 170,
    borderRadius: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colores.verdeSuave,
    backgroundColor: colores.verdeClaro,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 20,
  },
  imagen: { width: '100%', height: '100%' },
  titulo: { color: colores.verde, fontSize: 16, marginTop: 8 },
  detalle: { color: colores.verdeSuave, fontSize: 13, marginTop: 4 },
});
