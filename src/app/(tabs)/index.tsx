import { Redirect } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import ChipEstado from '../../components/ui/chipEstado';
import CustomButton from '../../components/ui/customButton';
import EstadoSincronizacion from '../../components/ui/estadoSincronizacion';
import FotoPlanta from '../../components/ui/fotoPlanta';
import Icono from '../../components/ui/icono';
import MensajeError from '../../components/ui/mensajeError';
import { colores } from '../../theme/colores';
import { fuenteTitulo } from '../../theme/fuentes';
import { useInicioViewModel } from '../../viewmodels/inicioViewModel';

export default function Index() {
  const vm = useInicioViewModel();

  if (vm.cargando) return null;
  if (vm.sinSesion) return <Redirect href="/login" />;

  return (
    <View style={styles.contenedor}>
      <FlatList
        data={vm.items}
        keyExtractor={(item) => item.uuid}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <Text style={styles.titulo}>GrowSense</Text>
            <View style={styles.saludo}>
              <Text style={styles.subtitulo}>{vm.saludo}</Text>
              <Icono nombre="leaf" tamano={14} color={colores.verde} />
            </View>

            <View style={styles.resumen}>
              <View style={styles.dato}>
                <Icono nombre="leaf-outline" tamano={18} color={colores.verdeSuave} />
                <Text style={styles.numero}>{vm.resumen.plantas}</Text>
                <Text style={styles.etiqueta}>Mis plantas</Text>
              </View>
              <View style={styles.dato}>
                <Icono nombre="water" tamano={18} color={colores.verdeSuave} />
                <Text style={styles.numero}>{vm.resumen.cuidadosHoy}</Text>
                <Text style={styles.etiqueta}>Cuidados hoy</Text>
              </View>
              <View style={styles.dato}>
                <Icono nombre="checkmark" tamano={18} color={colores.verdeSuave} />
                <Text style={styles.numero}>{vm.resumen.enBuenEstado}</Text>
                <Text style={styles.etiqueta}>En buen estado</Text>
              </View>
            </View>

            {vm.tipoEstado !== 'ok' && (
              <EstadoSincronizacion
                texto={vm.textoEstado}
                tipo={vm.tipoEstado}
                mostrarBoton={vm.mostrarBotonSincronizar}
                onSincronizar={vm.sincronizarAhora}
              />
            )}
            <MensajeError texto={vm.error} />

            <Text style={styles.seccion}>Mis plantas</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.vacio}>
            <Icono nombre="leaf-outline" tamano={64} color={colores.rosa} />
            <Text style={styles.textoVacio}>Aún no tienes plantas, agrega la primera</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={[styles.tarjeta, item.cuidado?.urgente && styles.tarjetaUrgente]}
            onPress={() => vm.irAPlanta(item.uuid)}
          >
            <FotoPlanta uri={item.fotoUri} grande />
            <View style={styles.datos}>
              <Text style={styles.nombre}>{item.nombre}</Text>
              <Text style={styles.especie}>{item.especie}</Text>
              {item.cuidado && (
                <ChipEstado texto={item.cuidado.texto} tipo={item.cuidado.tipo} urgente={item.cuidado.urgente} />
              )}
              {item.pendiente && <Text style={styles.pendiente}>Sin sincronizar</Text>}
            </View>
            <Icono nombre="chevron-forward" tamano={18} color={colores.verdeSuave} />
          </Pressable>
        )}
      />

      <View style={styles.boton}>
        <CustomButton titulo="Agregar planta" icono="add" onPress={vm.irANuevaPlanta} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colores.fondo },
  lista: { padding: 20, paddingTop: 56, paddingBottom: 110 },
  titulo: { fontSize: 30, color: colores.verdeOscuro, fontFamily: fuenteTitulo, fontWeight: '700' },
  saludo: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, marginBottom: 16 },
  subtitulo: { color: colores.verde, fontSize: 15 },
  resumen: {
    flexDirection: 'row',
    backgroundColor: colores.blanco,
    borderRadius: 22,
    paddingVertical: 16,
    marginBottom: 8,
  },
  dato: { flex: 1, alignItems: 'center', gap: 4 },
  numero: { fontSize: 22, fontWeight: '700', color: colores.verdeOscuro, fontFamily: fuenteTitulo },
  etiqueta: { fontSize: 12, color: colores.textoSuave },
  seccion: { fontSize: 17, fontWeight: '700', color: colores.verdeOscuro, marginTop: 18, marginBottom: 12 },
  vacio: { alignItems: 'center', padding: 40, gap: 12 },
  textoVacio: { color: colores.textoSuave, textAlign: 'center' },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colores.blanco,
    padding: 12,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colores.blanco,
    marginBottom: 12,
  },
  tarjetaUrgente: { borderColor: colores.rosa },
  datos: { flex: 1 },
  nombre: { fontSize: 17, fontWeight: '700', color: colores.verdeOscuro },
  especie: { color: colores.textoSuave, fontSize: 13, marginTop: 2 },
  pendiente: { color: colores.rosaOscuro, fontSize: 12, marginTop: 4 },
  boton: { position: 'absolute', left: 20, right: 20, bottom: 8 },
});
