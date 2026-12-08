import CustomButton from '../components/ui/customButton';
import CustomInput from '../components/ui/customInput';
import MensajeError from '../components/ui/mensajeError';
import Pantalla from '../components/ui/pantalla';
import { useRecuperarContraViewModel } from '../viewmodels/recuperarContraViewModel';

export default function RecuperarContra() {
  const vm = useRecuperarContraViewModel();

  return (
    <Pantalla>
      <CustomInput
        etiqueta="Correo"
        icono="mail-outline"
        value={vm.correo}
        onChangeText={vm.setCorreo}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <CustomInput etiqueta="Nueva contraseña" icono="lock-closed-outline" value={vm.nueva} onChangeText={vm.setNueva} secureTextEntry />
      <CustomInput
        etiqueta="Confirmar contraseña"
        icono="lock-closed-outline"
        value={vm.confirmar}
        onChangeText={vm.setConfirmar}
        secureTextEntry
      />

      <MensajeError texto={vm.error} />
      <CustomButton titulo="Cambiar contraseña" icono="key-outline" onPress={vm.recuperar} cargando={vm.cargando} />
    </Pantalla>
  );
}
