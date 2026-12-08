import { Pressable, StyleSheet, Text, View } from 'react-native';
import { OpcionTipo } from '../../models/cuidados';
import { colores } from '../../theme/colores';
import IconoTipoCuidado from './iconoTipoCuidado';

interface Props {
  etiqueta: string;
  opciones: OpcionTipo[];
  elegido: number | null;
  bloqueado?: boolean; // true cuando el tipo ya no se puede cambiar
  onElegir: (id: number) => void;
}

// botones en forma de píldora para elegir el tipo de cuidado, se usa en cuidados y recordatorios
export default function SelectorTipo({ etiqueta, opciones, elegido, bloqueado, onElegir }: Props) {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta.toUpperCase()}</Text>
      <View style={styles.opciones}>
        {opciones.map((opcion) => {
          const activo = elegido === opcion.id;
          return (
            <Pressable
              key={opcion.id}
              disabled={bloqueado}
              style={[styles.opcion, activo && styles.activo, bloqueado && !activo && styles.apagado]}
              onPress={() => onElegir(opcion.id)}
            >
              <IconoTipoCuidado tipo={opcion.tipo} tamano={18} color={activo ? colores.blanco : colores.verde} />
              <Text style={[styles.texto, activo && styles.textoActivo]}>{opcion.texto}</Text>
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
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: colores.blanco,
  },
  activo: { backgroundColor: colores.verdeOscuro },
  apagado: { opacity: 0.4 },
  texto: { color: colores.texto, fontSize: 15 },
  textoActivo: { color: colores.blanco, fontWeight: '600' },
});
