import { useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import CustomButton from '../components/ui/customButton';
import CustomInput from '../components/ui/customInput';
import { useRegistroViewModel } from '../viewmodels/registroViewModel';

export default function Registro() {
  const router = useRouter();
  const vm = useRegistroViewModel();

  const alPresionarRegistrar = async () => {
    const exito = await vm.registrar();
    if (exito) {
      Alert.alert('Listo', 'Tu cuenta fue creada. Ya puedes iniciar sesión.');
      router.replace('/login');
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
      <CustomInput
        etiqueta="Contraseña"
        value={vm.datos.contrasena}
        onChangeText={(t) => vm.cambiar('contrasena', t)}
        secureTextEntry
      />
      <CustomInput
        etiqueta="Confirmar contraseña"
        value={vm.datos.confirmar}
        onChangeText={(t) => vm.cambiar('confirmar', t)}
        secureTextEntry
      />

      {vm.error !== '' && <Text style={styles.error}>{vm.error}</Text>}

      <CustomButton titulo="Registrarme" onPress={alPresionarRegistrar} cargando={vm.cargando} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { padding: 24 },
  error: { color: '#b3261e', marginBottom: 8 },
});
