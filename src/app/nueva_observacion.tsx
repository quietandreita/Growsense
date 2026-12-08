import FormularioObservacion from '../components/formularioObservacion';
import Pantalla from '../components/ui/pantalla';
import { useRegistrarObservacionViewModel } from '../viewmodels/registrarObservacionViewModel';

export default function NuevaObservacion() {
  const vm = useRegistrarObservacionViewModel();

  return (
    <Pantalla>
      <FormularioObservacion
        contenido={vm.contenido}
        onCambiar={vm.setContenido}
        error={vm.error}
        cargando={vm.cargando}
        onGuardar={vm.guardar}
      />
    </Pantalla>
  );
}
