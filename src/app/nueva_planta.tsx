import { useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import FormularioPlanta from '../components/formularioPlanta';
import { useRegistrarPlantaViewModel } from '../viewmodels/registrarPlantaViewModel';

export default function NuevaPlanta() {
  const router = useRouter();
  const vm = useRegistrarPlantaViewModel();

  const alGuardar = async () => {
    const exito = await vm.guardar();
    if (exito) {
      Alert.alert('Listo', 'Tu planta fue registrada.');
      router.back();
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <FormularioPlanta
        datos={vm.datos}
        cambiar={vm.cambiar}
        fotoUri={vm.fotoVista}
        onElegirFoto={vm.elegirFoto}
        error={vm.error}
        cargando={vm.cargando}
        textoBoton="Guardar planta"
        onGuardar={alGuardar}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { padding: 24 },
});
