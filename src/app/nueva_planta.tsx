import FormularioPlanta from '../components/formularioPlanta';
import Pantalla from '../components/ui/pantalla';
import { useRegistrarPlantaViewModel } from '../viewmodels/registrarPlantaViewModel';

export default function NuevaPlanta() {
  const vm = useRegistrarPlantaViewModel();

  return (
    <Pantalla>
      <FormularioPlanta
        datos={vm.datos}
        cambiar={vm.cambiar}
        fotoUri={vm.fotoVista}
        frecuencia={vm.frecuencia}
        onCambiarFrecuencia={vm.cambiarFrecuencia}
        onElegirFoto={vm.elegirFoto}
        error={vm.error}
        cargando={vm.cargando}
        textoBoton="Guardar planta"
        onGuardar={vm.guardar}
      />
    </Pantalla>
  );
}
