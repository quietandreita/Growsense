import { FlatList, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import CustomButton from '../components/ui/customButton';
import Icono from '../components/ui/icono';
import IconoTipoCuidado from '../components/ui/iconoTipoCuidado';
import MensajeError from '../components/ui/mensajeError';
import { colores } from '../theme/colores';
import { useRecordatoriosViewModel } from '../viewmodels/recordatoriosViewModel';

export default function RecordatoriosPlanta() {
  const vm = useRecordatoriosViewModel();

  return (
    <View style={styles.contenedor}>
      <FlatList
        data={vm.items}
        keyExtractor={(item) => item.uuid}
        contentContainerStyle={styles.lista}
        ListHeaderComponent={<MensajeError texto={vm.error} />}
        ListEmptyComponent={
          <View style={styles.vacio}>
            <Icono nombre="notifications-outline" tamano={64} color={colores.rosa} />
            <Text style={styles.textoVacio}>Esta planta aún no tiene recordatorios</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.tarjeta}>
            <IconoTipoCuidado tipo={item.tipo} tamano={26} color={colores.verde} />
            <View style={styles.datos}>
              <Text style={styles.tipo}>{item.tipoTexto}</Text>
              <Text style={styles.frecuencia}>{item.frecuencia}</Text>
              <Text style={styles.estado}>{item.estado}</Text>
              {item.activo && <Text style={styles.proxima}>Próximo aviso {item.proxima}</Text>}
            </View>
            <Pressable onPress={() => vm.irAModificar(item.uuid)} hitSlop={8}>
              <Icono nombre="pencil-outline" tamano={22} color={colores.verde} />
            </Pressable>
            <Switch
              value={item.activo}
              onValueChange={() => vm.alternarEstado(item.uuid)}
              trackColor={{ false: colores.borde, true: colores.rosa }}
              thumbColor={item.activo ? colores.verde : colores.blanco}
            />
          </View>
        )}
      />
      <View style={styles.boton}>
        <CustomButton titulo="Programar recordatorio" icono="add-circle-outline" onPress={vm.irAProgramar} />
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
  frecuencia: { color: colores.verdeOscuro },
  estado: { color: colores.textoSuave, fontSize: 13 },
  proxima: { color: colores.rosaOscuro, fontSize: 13, marginTop: 2 },
  boton: { padding: 20, paddingTop: 0 },
});
