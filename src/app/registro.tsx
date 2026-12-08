import CustomButton from '../components/ui/customButton';
import CustomInput from '../components/ui/customInput';
import MensajeError from '../components/ui/mensajeError';
import Pantalla from '../components/ui/pantalla';
import { useRegistroViewModel } from '../viewmodels/registroViewModel';

export default function Registro() {
  const vm = useRegistroViewModel();

  return (
    <Pantalla>
      <CustomInput etiqueta="Nombre" icono="person-outline" value={vm.datos.nombre} onChangeText={(t) => vm.cambiar('nombre', t)} />
      <CustomInput etiqueta="Apellido" icono="person-outline" value={vm.datos.apellido} onChangeText={(t) => vm.cambiar('apellido', t)} />
      <CustomInput
        etiqueta="Correo"
        icono="mail-outline"
        value={vm.datos.correo}
        onChangeText={(t) => vm.cambiar('correo', t)}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <CustomInput
        etiqueta="Contraseña"
        icono="lock-closed-outline"
        value={vm.datos.contrasena}
        onChangeText={(t) => vm.cambiar('contrasena', t)}
        secureTextEntry
      />
      <CustomInput
        etiqueta="Confirmar contraseña"
        icono="lock-closed-outline"
        value={vm.datos.confirmar}
        onChangeText={(t) => vm.cambiar('confirmar', t)}
        secureTextEntry
      />

      <MensajeError texto={vm.error} />
      <CustomButton titulo="Registrarme" icono="checkmark-circle-outline" onPress={vm.registrar} cargando={vm.cargando} />
    </Pantalla>
  );
}
