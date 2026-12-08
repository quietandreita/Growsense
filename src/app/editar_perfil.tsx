import CustomButton from '../components/ui/customButton';
import CustomInput from '../components/ui/customInput';
import MensajeError from '../components/ui/mensajeError';
import Pantalla from '../components/ui/pantalla';
import { useEditarPerfilViewModel } from '../viewmodels/editarPerfilViewModel';

export default function EditarPerfil() {
  const vm = useEditarPerfilViewModel();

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

      <MensajeError texto={vm.error} />
      <CustomButton titulo="Guardar cambios" icono="checkmark-circle-outline" onPress={vm.guardar} cargando={vm.cargando} />
    </Pantalla>
  );
}
