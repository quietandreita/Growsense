import FormularioCuidado from '../components/formularioCuidado';
import Pantalla from '../components/ui/pantalla';
import { useEditarCuidadoViewModel } from '../viewmodels/editarCuidadoViewModel';

export default function EditarCuidado() {
  const vm = useEditarCuidadoViewModel();

  return (
    <Pantalla>
      <FormularioCuidado
        datos={vm.datos}
        opciones={vm.opciones}
        onElegirTipo={vm.elegirTipo}
        onCambiarFecha={vm.setFecha}
        onCambiarDescripcion={vm.setDescripcion}
        error={vm.error}
        cargando={vm.cargando}
        textoBoton="Guardar cambios"
        onGuardar={vm.guardar}
      />
    </Pantalla>
  );
}
