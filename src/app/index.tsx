import { Redirect, useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import CustomButton from '../components/ui/customButton';
import FotoPlanta from '../components/ui/fotoPlanta';
import { fotoParaMostrar } from '../services/fotoService';
import { usePlantasViewModel } from '../viewmodels/plantasViewModel';
import { useSesionViewModel } from '../viewmodels/sesionViewModel';
import { useSincronizacionViewModel } from '../viewmodels/sincronizacionViewModel';

export default function Index() {
  const router = useRouter();
  const { usuario, cargando, cerrarSesion } = useSesionViewModel();
  const vm = usePlantasViewModel();
  const sync = useSincronizacionViewModel();

  if (cargando) return null;

  // Si no hay sesión manda al login
  if (!usuario) return <Redirect href="/login" />;

  return (
    <View style={styles.contenedor}>
      <FlatList
        data={vm.plantas}
        keyExtractor={(planta) => planta.uuid}
        ListHeaderComponent={
          <View style={styles.encabezado}>
            <Text style={styles.saludo}>Hola, {usuario.nombre} 🌱</Text>
            <Text style={styles.subtitulo}>Mis plantas: {vm.plantas.length}</Text>
            {vm.error !== '' && <Text style={styles.error}>{vm.error}</Text>}
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.vacio}>Aún no tienes plantas. ¡Agrega la primera!</Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.tarjeta}
            onPress={() => router.push({ pathname: '/infoPlanta', params: { id: item.uuid } })}
          >
            <FotoPlanta uri={fotoParaMostrar(item)} />
            <View style={styles.textos}>
              <Text style={styles.nombrePlanta}>{item.nombre}</Text>
              <Text style={styles.especie}>{item.especie || 'Sin especie'}</Text>
            </View>
            <Text style={styles.flecha}>›</Text>
          </Pressable>
        )}
        ListFooterComponent={
          <View style={styles.pie}>
            <CustomButton titulo="Editar perfil" onPress={() => router.push('/editar_perfil')} secundario />
            <CustomButton titulo="Cerrar sesión" onPress={cerrarSesion} secundario />
          </View>
        }
      />

      <View style={styles.botonAgregar}>
        <CustomButton titulo="+ Agregar planta" onPress={() => router.push('/nueva_planta')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1 },
  encabezado: { padding: 24, paddingBottom: 8 },
  saludo: { fontSize: 26, fontWeight: 'bold', color: '#2f7d3b' },
  subtitulo: { color: '#555', marginTop: 4 },
  error: { color: '#b3261e', marginTop: 8 },
  vacio: { textAlign: 'center', color: '#777', marginTop: 32 },
  tarjeta: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 24,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },
  textos: { flex: 1, marginLeft: 12 },
  nombrePlanta: { fontSize: 17, fontWeight: '600', color: '#1f2d21' },
  especie: { color: '#6b7f6e', marginTop: 2 },
  sinSincronizar: { color: '#8a6200', fontSize: 12, marginTop: 4 },
  flecha: { fontSize: 24, color: '#9aa89a' },
  pie: { padding: 24 },
  botonAgregar: { padding: 16, paddingTop: 0 },
});
