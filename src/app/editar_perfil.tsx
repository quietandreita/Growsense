import { useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import CustomButton from '../components/ui/customButton';
import CustomInput from '../components/ui/customInput';
import { useEditarPerfilViewModel } from '../viewmodels/editarPerfilViewModel';

export default function EditarPerfil() {
  const router = useRouter();
  const vm = useEditarPerfilViewModel();

  const alPresionarGuardar = async () => {
    const exito = await vm.guardar();
    if (exito) {
      Alert.alert('Listo', 'Tu información fue actualizada.');
      router.back();
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <CustomInput etiqueta="Nombre" value={vm.datos.nombre} onChangeText={(t) => vm.cambiar('nombre', t)} />
      <CustomInput etiqueta="Apellido" value={vm.datos.apellido} onChangeText={(t) => vm.cambiar('apellido', t)} />
      <CustomInput
        etiqueta="Correo"
        value={vm.datos.correo}
        onChangeText={(t) => vm.cambiar('correo', t)}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      {vm.error !== '' && <Text style={styles.error}>{vm.error}</Text>}

      <CustomButton titulo="Guardar cambios" onPress={alPresionarGuardar} cargando={vm.cargando} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { padding: 24 },
  error: { color: '#b3261e', marginBottom: 8 },
});
