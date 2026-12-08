import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import CustomButton from '../components/ui/customButton';
import Icono from '../components/ui/icono';
import IconoTipoCuidado from '../components/ui/iconoTipoCuidado';
import MensajeError from '../components/ui/mensajeError';
import { colores } from '../theme/colores';
import { useHistorialCuidadosViewModel } from '../viewmodels/historialCuidadosViewModel';

export default function HistorialCuidados() {
  const vm = useHistorialCuidadosViewModel();

  return (
    <View style={styles.contenedor}>
      <FlatList
        data={vm.items}
        keyExtractor={(item) => item.uuid}
        contentContainerStyle={styles.lista}
        ListHeaderComponent={<MensajeError texto={vm.error} />}
        ListEmptyComponent={
          <View style={styles.vacio}>
            <Icono nombre="water-outline" tamano={64} color={colores.rosa} />
            <Text style={styles.textoVacio}>Esta planta aún no tiene cuidados registrados</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.tarjeta}>
            <IconoTipoCuidado tipo={item.tipo} tamano={26} color={colores.verde} />
            <View style={styles.datos}>
              <Text style={styles.tipo}>{item.tipoTexto}</Text>
              <Text style={styles.fecha}>{item.fecha}</Text>
              {item.notas !== '' && <Text style={styles.notas}>{item.notas}</Text>}
            </View>
            <Pressable onPress={() => vm.irAEditar(item.uuid)} hitSlop={8}>
              <Icono nombre="pencil-outline" tamano={22} color={colores.verde} />
            </Pressable>
            <Pressable onPress={() => vm.eliminar(item)} hitSlop={8}>
              <Icono nombre="trash-outline" tamano={22} color={colores.rosaOscuro} />
            </Pressable>
          </View>
        )}
      />
      <View style={styles.boton}>
        <CustomButton titulo="Registrar cuidado" icono="add-circle-outline" onPress={vm.irARegistrar} />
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colores.blanco,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colores.borde,
    marginBottom: 10,
  },
  datos: { flex: 1 },
  tipo: { fontSize: 16, fontWeight: '600', color: colores.texto },
  fecha: { color: colores.rosaOscuro },
  notas: { color: colores.textoSuave, marginTop: 2 },
  boton: { padding: 20, paddingTop: 0 },
});
