import FormularioRecordatorio from '../components/formularioRecordatorio';
import Pantalla from '../components/ui/pantalla';
import { useRegistrarRecordatorioViewModel } from '../viewmodels/registrarRecordatorioViewModel';

export default function NuevoRecordatorio() {
  const vm = useRegistrarRecordatorioViewModel();

  return (
    <Pantalla>
      <FormularioRecordatorio
        datos={vm.datos}
        opciones={vm.opciones}
        tipoFijo={vm.tipoFijo}
        onElegirTipo={vm.elegirTipo}
        onCambiarFrecuencia={vm.setFrecuencia}
        error={vm.error}
        cargando={vm.cargando}
        textoBoton="Programar recordatorio"
        onGuardar={vm.guardar}
      />
    </Pantalla>
  );
}
