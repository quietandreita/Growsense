import { Pressable, StyleSheet, Text, View } from 'react-native';
import CustomButton from '../components/ui/customButton';
import IconoTipoCuidado from '../components/ui/iconoTipoCuidado';
import MensajeError from '../components/ui/mensajeError';
import Pantalla from '../components/ui/pantalla';
import PortadaPlanta from '../components/ui/portadaPlanta';
import TarjetaDato from '../components/ui/tarjetaDato';
import { colores } from '../theme/colores';
import { useInfoPlantaViewModel } from '../viewmodels/infoPlantaViewModel';

export default function InfoPlanta() {
  const vm = useInfoPlantaViewModel();

  if (!vm.planta) {
    return (
      <Pantalla>
        <MensajeError texto={vm.error} />
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <PortadaPlanta uri={vm.planta.fotoUri} titulo={vm.planta.nombre} subtitulo={vm.planta.especie} />
      {vm.planta.pendiente && <Text style={styles.pendiente}>Sin sincronizar</Text>}

      <View style={styles.resumen}>
        <TarjetaDato icono="water" valor={vm.resumen.proximoRiego} etiqueta="Próximo riego" />
        <TarjetaDato icono="sunny-outline" valor={vm.resumen.frecuencia} etiqueta="Frecuencia" tono="crema" />
        <TarjetaDato icono="leaf-outline" valor={vm.resumen.ultimoCuidado} etiqueta="Último cuidado" />
      </View>

      <MensajeError texto={vm.error} />
      <CustomButton titulo="Registrar riego de hoy" icono="water" onPress={vm.registrarRiegoHoy} />

      <View style={styles.encabezado}>
        <Text style={styles.seccion}>Historial de cuidados</Text>
        <Pressable onPress={vm.verHistorial}>
          <Text style={styles.verTodo}>Ver todo</Text>
        </Pressable>
      </View>

      {vm.recientes.length === 0 && <Text style={styles.vacio}>Todavía no hay cuidados registrados</Text>}
      {vm.recientes.map((c) => (
        <View key={c.uuid} style={styles.cuidado}>
          <View style={styles.icono}>
            <IconoTipoCuidado tipo={c.tipo} tamano={20} color={colores.verde} />
          </View>
          <View style={styles.datos}>
            <Text style={styles.tipo}>{c.tipoTexto}</Text>
            <Text style={styles.notas}>{c.notas}</Text>
          </View>
          <Text style={styles.fecha}>{c.fecha}</Text>
        </View>
      ))}

      <Text style={styles.seccion}>Más opciones</Text>
      <CustomButton titulo="Recordatorios" icono="notifications-outline" secundario onPress={vm.verRecordatorios} />
      <CustomButton titulo="Observaciones" icono="document-text-outline" secundario onPress={vm.verObservaciones} />
      <CustomButton titulo="Editar planta" icono="pencil-outline" secundario onPress={vm.editar} />
      <CustomButton titulo="Eliminar planta" icono="trash-outline" peligro onPress={vm.eliminar} />
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  pendiente: { color: colores.rosaOscuro, marginBottom: 8, textAlign: 'center' },
  resumen: { flexDirection: 'row', gap: 10 },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 12 },
  seccion: { fontSize: 17, fontWeight: '700', color: colores.verdeOscuro, marginTop: 8 },
  verTodo: { color: colores.verde, fontWeight: '600' },
  vacio: { color: colores.textoSuave },
  cuidado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colores.blanco,
    borderRadius: 20,
    padding: 12,
    marginBottom: 10,
  },
  icono: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colores.verdeClaro,
    justifyContent: 'center',
    alignItems: 'center',
  },
  datos: { flex: 1 },
  tipo: { fontWeight: '700', color: colores.verdeOscuro, fontSize: 15 },
  notas: { color: colores.textoSuave, fontSize: 13 },
  fecha: { color: colores.textoSuave, fontSize: 12 },
});
