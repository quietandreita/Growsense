import { Image, StyleSheet, Text, View } from 'react-native';
import { colores } from '../../theme/colores';
import { fuenteTitulo } from '../../theme/fuentes';
import Icono from './icono';

interface Props {
  uri: string | null;
  titulo: string;
  subtitulo: string;
}

// foto grande de la planta con su nombre encima, se usa en el detalle
export default function PortadaPlanta({ uri, titulo, subtitulo }: Props) {
  return (
    <View style={styles.portada}>
      {uri ? (
        <Image source={{ uri }} style={styles.imagen} />
      ) : (
        <View style={[styles.imagen, styles.vacia]}>
          <Icono nombre="leaf" tamano={64} color={colores.verde} />
        </View>
      )}
      <View style={styles.sombra} />
      <View style={styles.textos}>
        <Text style={styles.subtitulo}>{subtitulo.toUpperCase()}</Text>
        <Text style={styles.titulo}>{titulo}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  portada: { height: 230, borderRadius: 28, overflow: 'hidden', marginBottom: 16 },
  imagen: { width: '100%', height: '100%' },
  vacia: { backgroundColor: colores.verdeClaro, justifyContent: 'center', alignItems: 'center' },
  sombra: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, backgroundColor: 'rgba(31,45,33,0.45)' },
  textos: { position: 'absolute', left: 18, right: 18, bottom: 16 },
  subtitulo: { color: colores.blanco, fontSize: 12, letterSpacing: 1, opacity: 0.9 },
  titulo: { color: colores.blanco, fontSize: 26, fontFamily: fuenteTitulo, fontWeight: '700' },
});
