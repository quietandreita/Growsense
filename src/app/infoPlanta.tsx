import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import CustomButton from '../components/ui/customButton';
import FotoPlanta from '../components/ui/fotoPlanta';
import { fotoParaMostrar } from '../services/fotoService';
import { useInfoPlantaViewModel } from '../viewmodels/infoPlantaViewModel';

export default function InfoPlanta() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // uuid de la planta que viene de la lista
  const vm = useInfoPlantaViewModel(id);

  // Pide confirmación antes de eliminar
  const confirmarEliminar = () => {
    Alert.alert('Eliminar planta', `¿Seguro que quieres eliminar "${vm.planta?.nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          const exito = await vm.eliminar();
          if (exito) {
            Alert.alert('Listo', 'La planta fue eliminada.');
            router.replace('/');
          }
        },
      },
    ]);
  };

  if (vm.error !== '') {
    return <Text style={styles.error}>{vm.error}</Text>;
  }
  if (!vm.planta) return null;

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <FotoPlanta uri={fotoParaMostrar(vm.planta)} grande />
      <Text style={styles.nombre}>{vm.planta.nombre}</Text>

      <View style={styles.tarjeta}>
        <Text style={styles.etiqueta}>Especie</Text>
        <Text style={styles.valor}>{vm.planta.especie || 'Sin especificar'}</Text>

        <Text style={styles.etiqueta}>Fecha de adquisición</Text>
        <Text style={styles.valor}>{vm.planta.fecha_adquisicion || 'Sin especificar'}</Text>

        <Text style={styles.etiqueta}>Notas</Text>
        <Text style={styles.valor}>{vm.planta.descripcion || 'Sin notas'}</Text>
      </View>

      <CustomButton
        titulo="Editar planta"
        onPress={() => router.push({ pathname: '/editar_planta', params: { id } })}
      />
      <CustomButton titulo="Eliminar planta" onPress={confirmarEliminar} secundario />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { padding: 24 },
  nombre: { fontSize: 28, fontWeight: 'bold', color: '#2f7d3b', marginBottom: 8 },
  pendiente: { color: '#8a6200', marginBottom: 12 },
  tarjeta: { backgroundColor: '#eef5ee', borderRadius: 12, padding: 16, marginBottom: 16 },
  etiqueta: { fontSize: 13, color: '#5f7a63', marginTop: 8 },
  valor: { fontSize: 16, color: '#1f2d21' },
  error: { color: '#b3261e', padding: 24 },
});
