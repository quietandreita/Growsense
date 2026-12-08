import FormularioPlanta from '../components/formularioPlanta';
import Pantalla from '../components/ui/pantalla';
import { useEditarPlantaViewModel } from '../viewmodels/editarPlantaViewModel';

export default function EditarPlanta() {
  const vm = useEditarPlantaViewModel();

  return (
    <Pantalla>
      <FormularioPlanta
        datos={vm.datos}
        cambiar={vm.cambiar}
        fotoUri={vm.fotoVista}
        onElegirFoto={vm.elegirFoto}
        error={vm.error}
        cargando={vm.cargando}
        textoBoton="Guardar cambios"
        onGuardar={vm.guardar}
      />
    </Pantalla>
  );
}
