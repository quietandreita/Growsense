import { FlatList, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import CustomButton from '../../components/ui/customButton';
import Icono from '../../components/ui/icono';
import IconoTipoCuidado from '../../components/ui/iconoTipoCuidado';
import MensajeError from '../../components/ui/mensajeError';
import { colores } from '../../theme/colores';
import { fuenteTitulo } from '../../theme/fuentes';
import { useRecordatoriosGeneralViewModel } from '../../viewmodels/recordatoriosGeneralViewModel';

export default function Recordatorios() {
  const vm = useRecordatoriosGeneralViewModel();

  return (
    <View style={styles.contenedor}>
      <FlatList
        data={vm.items}
        keyExtractor={(item) => item.uuid}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <Text style={styles.titulo}>Recordatorios</Text>
            <Text style={styles.subtitulo}>Gestiona los cuidados automáticos</Text>
            <MensajeError texto={vm.error} />

            {vm.proximo && (
              <View style={styles.proximo}>
                <Text style={styles.proximoEtiqueta}>PRÓXIMO CUIDADO</Text>
                <Text style={styles.proximoTitulo}>{vm.proximo.titulo}</Text>
                <Text style={styles.proximoDetalle}>{vm.proximo.detalle}</Text>
                <View style={styles.proximoBoton}>
                  <CustomButton titulo="Marcar hecho" onPress={vm.marcarHecho} secundario />
                </View>
              </View>
            )}

            <Text style={styles.seccion}>Todos los recordatorios</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.vacio}>
            <Icono nombre="notifications-outline" tamano={64} color={colores.rosa} />
            <Text style={styles.textoVacio}>
              Aún no hay recordatorios, programa uno desde el detalle de una planta
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={[styles.tarjeta, !item.activo && styles.apagada]}
            onPress={() => vm.irAModificar(item.uuid)}
          >
            <View style={styles.icono}>
              <IconoTipoCuidado tipo={item.tipo} tamano={22} color={colores.verde} />
            </View>
            <View style={styles.datos}>
              <Text style={styles.planta}>{item.planta}</Text>
              <Text style={styles.detalle}>{item.detalle}</Text>
              <Text style={styles.proxima}>{item.proxima}</Text>
            </View>
            <Switch
              value={item.activo}
              onValueChange={() => vm.alternarEstado(item.uuid)}
              trackColor={{ false: colores.borde, true: colores.verdeSuave }}
              thumbColor={colores.blanco}
            />
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colores.fondo },
  lista: { padding: 20, paddingTop: 56, paddingBottom: 32 },
  titulo: { fontSize: 30, color: colores.verdeOscuro, fontFamily: fuenteTitulo, fontWeight: '700' },
  subtitulo: { color: colores.verde, fontSize: 15, marginTop: 4, marginBottom: 16 },
  proximo: { backgroundColor: colores.verde, borderRadius: 26, padding: 20, marginBottom: 8 },
  proximoEtiqueta: { color: colores.blanco, fontSize: 12, letterSpacing: 1, opacity: 0.85 },
  proximoTitulo: { color: colores.blanco, fontSize: 24, fontFamily: fuenteTitulo, fontWeight: '700', marginTop: 6 },
  proximoDetalle: { color: colores.blanco, opacity: 0.9, marginTop: 4 },
  proximoBoton: { alignSelf: 'flex-end', width: 160 },
  seccion: { fontSize: 17, fontWeight: '700', color: colores.verdeOscuro, marginTop: 18, marginBottom: 12 },
  vacio: { alignItems: 'center', padding: 40, gap: 12 },
  textoVacio: { color: colores.textoSuave, textAlign: 'center' },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colores.blanco,
    padding: 14,
    borderRadius: 22,
    marginBottom: 12,
  },
  apagada: { opacity: 0.55 },
  icono: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colores.verdeClaro,
    justifyContent: 'center',
    alignItems: 'center',
  },
  datos: { flex: 1 },
  planta: { fontSize: 16, fontWeight: '700', color: colores.verdeOscuro },
  detalle: { color: colores.verde, fontSize: 13, marginTop: 2 },
  proxima: { color: colores.textoSuave, fontSize: 12, marginTop: 2 },
});
