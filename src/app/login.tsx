import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import CustomButton from '../components/ui/customButton';
import CustomInput from '../components/ui/customInput';
import { useLoginViewModel } from '../viewmodels/loginViewModel';

export default function Login() {
  const router = useRouter();
  const vm = useLoginViewModel();

  const alPresionarEntrar = async () => {
    const exito = await vm.entrar();
    if (exito) router.replace('/');
  };

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <Text style={styles.titulo}>GrowSense</Text>

      <CustomInput
        etiqueta="Correo"
        value={vm.correo}
        onChangeText={vm.setCorreo}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <CustomInput
        etiqueta="Contraseña"
        value={vm.contrasena}
        onChangeText={vm.setContrasena}
        secureTextEntry
      />

      {vm.error !== '' && <Text style={styles.error}>{vm.error}</Text>}

      <CustomButton titulo="Entrar" onPress={alPresionarEntrar} cargando={vm.cargando} />
      <CustomButton
        titulo="¿Olvidaste tu contraseña?"
        onPress={() => router.push('/recuperar_contra')}
        secundario
      />
      <CustomButton titulo="Crear cuenta" onPress={() => router.push('/registro')} secundario />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { padding: 24, justifyContent: 'center', flexGrow: 1 },
  titulo: { fontSize: 32, fontWeight: 'bold', color: '#2f7d3b', textAlign: 'center', marginBottom: 32 },
  error: { color: '#b3261e', marginBottom: 8 },
});
