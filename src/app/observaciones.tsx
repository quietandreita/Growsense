import { FlatList, StyleSheet, Text, View } from 'react-native';
import CustomButton from '../components/ui/customButton';
import Icono from '../components/ui/icono';
import MensajeError from '../components/ui/mensajeError';
import { colores } from '../theme/colores';
import { useHistorialObservacionesViewModel } from '../viewmodels/historialObservacionesViewModel';

export default function Observaciones() {
  const vm = useHistorialObservacionesViewModel();

  return (
    <View style={styles.contenedor}>
      <FlatList
        data={vm.items}
        keyExtractor={(item) => item.uuid}
        contentContainerStyle={styles.lista}
        ListHeaderComponent={<MensajeError texto={vm.error} />}
        ListEmptyComponent={
          <View style={styles.vacio}>
            <Icono nombre="document-text-outline" tamano={64} color={colores.rosa} />
            <Text style={styles.textoVacio}>Esta planta aún no tiene observaciones</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.tarjeta}>
            <View style={styles.fila}>
              <Icono nombre="calendar-outline" tamano={18} color={colores.rosaOscuro} />
              <Text style={styles.fecha}>{item.fecha}</Text>
              {item.pendiente && <Text style={styles.pendiente}>Sin sincronizar</Text>}
            </View>
            <Text style={styles.contenido}>{item.contenido}</Text>
          </View>
        )}
      />
      <View style={styles.boton}>
        <CustomButton titulo="Registrar observación" icono="add-circle-outline" onPress={vm.irARegistrar} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colores.fondo },
  lista: { padding: 20 },
  vacio: { alignItems: 'center', padding: 40, gap: 12 },
  textoVacio: { color: colores.textoSuave, textAlign: 'center' },
  tarjeta: {
    backgroundColor: colores.blanco,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colores.borde,
    marginBottom: 10,
    gap: 6,
  },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fecha: { color: colores.rosaOscuro, fontWeight: '600', flex: 1 },
  pendiente: { color: colores.rosaOscuro, fontSize: 12 },
  contenido: { color: colores.texto, fontSize: 16 },
  boton: { padding: 20, paddingTop: 0 },
});
