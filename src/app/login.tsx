import { StyleSheet, Text, View } from 'react-native';
import CustomButton from '../components/ui/customButton';
import CustomInput from '../components/ui/customInput';
import Icono from '../components/ui/icono';
import MensajeError from '../components/ui/mensajeError';
import Pantalla from '../components/ui/pantalla';
import { colores } from '../theme/colores';
import { useLoginViewModel } from '../viewmodels/loginViewModel';

export default function Login() {
  const vm = useLoginViewModel();

  return (
    <Pantalla>
      <View style={styles.logo}>
        <Icono nombre="leaf" tamano={64} color={colores.verde} />
        <Text style={styles.titulo}>GrowSense</Text>
      </View>

      <CustomInput
        etiqueta="Correo"
        icono="mail-outline"
        value={vm.correo}
        onChangeText={vm.setCorreo}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <CustomInput
        etiqueta="Contraseña"
        icono="lock-closed-outline"
        value={vm.contrasena}
        onChangeText={vm.setContrasena}
        secureTextEntry
      />

      <MensajeError texto={vm.error} />
      <CustomButton titulo="Entrar" icono="log-in-outline" onPress={vm.entrar} cargando={vm.cargando} />
      <CustomButton titulo="Crear cuenta" icono="person-add-outline" secundario onPress={vm.irARegistro} />
      <Text style={styles.enlace} onPress={vm.irARecuperar}>
        Olvidé mi contraseña
      </Text>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  logo: { alignItems: 'center', marginVertical: 24 },
  titulo: { fontSize: 30, fontWeight: '700', color: colores.verdeOscuro },
  enlace: { textAlign: 'center', color: colores.rosaOscuro, marginTop: 16 },
});
