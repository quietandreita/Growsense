import FormularioRecordatorio from '../components/formularioRecordatorio';
import Pantalla from '../components/ui/pantalla';
import { useEditarRecordatorioViewModel } from '../viewmodels/editarRecordatorioViewModel';

export default function EditarRecordatorio() {
  const vm = useEditarRecordatorioViewModel();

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
        textoBoton="Guardar cambios"
        onGuardar={vm.guardar}
      />
    </Pantalla>
  );
}
