import FormularioCuidado from '../components/formularioCuidado';
import Pantalla from '../components/ui/pantalla';
import { useRegistrarCuidadoViewModel } from '../viewmodels/registrarCuidadoViewModel';

export default function NuevoCuidado() {
  const vm = useRegistrarCuidadoViewModel();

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
        textoBoton="Guardar cuidado"
        onGuardar={vm.guardar}
      />
    </Pantalla>
  );
}
