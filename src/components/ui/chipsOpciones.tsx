import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores } from '../../theme/colores';

interface Props {
  etiqueta: string;
  opciones: string[];
  elegida: string;
  onElegir: (opcion: string) => void;
}

// píldoras de texto para elegir una opción, por ejemplo el tipo de planta
// al tocar la opción elegida otra vez, se quita la selección
export default function ChipsOpciones({ etiqueta, opciones, elegida, onElegir }: Props) {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta.toUpperCase()}</Text>
      <View style={styles.opciones}>
        {opciones.map((opcion) => {
          const activa = elegida === opcion;
          return (
            <Pressable
              key={opcion}
              style={[styles.opcion, activa && styles.activa]}
              onPress={() => onElegir(activa ? '' : opcion)}
            >
              <Text style={[styles.texto, activa && styles.textoActivo]}>{opcion}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { marginBottom: 16 },
  etiqueta: { fontSize: 12, color: colores.verde, marginBottom: 8, fontWeight: '600', letterSpacing: 0.8 },
  opciones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcion: { borderRadius: 20, paddingVertical: 10, paddingHorizontal: 18, backgroundColor: colores.blanco },
  activa: { backgroundColor: colores.verdeOscuro },
  texto: { color: colores.texto, fontSize: 15 },
  textoActivo: { color: colores.blanco, fontWeight: '600' },
});
