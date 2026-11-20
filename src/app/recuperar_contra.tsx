import { useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import CustomButton from '../components/ui/customButton';
import CustomInput from '../components/ui/customInput';
import { useRecuperarContraViewModel } from '../viewmodels/recuperarContraViewModel';

export default function RecuperarContra() {
  const router = useRouter();
  const vm = useRecuperarContraViewModel();

  const alPresionarCambiar = async () => {
    const exito = await vm.recuperar();
    if (exito) {
      Alert.alert('Listo', 'Tu contraseña fue actualizada.');
      router.replace('/login');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <CustomInput
        etiqueta="Correo de tu cuenta"
        value={vm.correo}
        onChangeText={vm.setCorreo}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <CustomInput etiqueta="Nueva contraseña" value={vm.nueva} onChangeText={vm.setNueva} secureTextEntry />
      <CustomInput
        etiqueta="Confirmar contraseña"
        value={vm.confirmar}
        onChangeText={vm.setConfirmar}
        secureTextEntry
      />

      {vm.error !== '' && <Text style={styles.error}>{vm.error}</Text>}

      <CustomButton titulo="Cambiar contraseña" onPress={alPresionarCambiar} cargando={vm.cargando} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { padding: 24 },
  error: { color: '#b3261e', marginBottom: 8 },
});
