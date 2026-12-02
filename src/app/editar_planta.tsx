import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import FormularioPlanta from '../components/formularioPlanta';
import { useEditarPlantaViewModel } from '../viewmodels/editarPlantaViewModel';

export default function EditarPlanta() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // uuid de la planta que viene de la pantalla anterior
  const vm = useEditarPlantaViewModel(id);

  const alGuardar = async () => {
    const exito = await vm.guardar();
    if (exito) {
      Alert.alert('Listo', 'Los cambios fueron guardados.');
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
        textoBoton="Guardar cambios"
        onGuardar={alGuardar}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { padding: 24 },
});
