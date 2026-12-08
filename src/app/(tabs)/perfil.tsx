import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Pressable } from 'react-native';
import CustomButton from '../../components/ui/customButton';
import Icono, { NombreIcono } from '../../components/ui/icono';
import MensajeError from '../../components/ui/mensajeError';
import { colores } from '../../theme/colores';
import { fuenteTitulo } from '../../theme/fuentes';
import { usePerfilViewModel } from '../../viewmodels/perfilViewModel';

// fila de la sección Cuenta, con una flecha a la derecha
function Fila({ texto, icono, onPress }: { texto: string; icono: NombreIcono; onPress: () => void }) {
  return (
    <Pressable style={styles.fila} onPress={onPress}>
      <Icono nombre={icono} tamano={20} color={colores.verde} />
      <Text style={styles.filaTexto}>{texto}</Text>
      <Icono nombre="chevron-forward" tamano={18} color={colores.verdeSuave} />
    </Pressable>
  );
}

export default function Perfil() {
  const vm = usePerfilViewModel();

  return (
    <ScrollView style={styles.contenedor} contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
      <Text style={styles.titulo}>Perfil</Text>
      <MensajeError texto={vm.error} />

      <View style={styles.tarjetaUsuario}>
        <View style={styles.avatar}>
          <Icono nombre="leaf" tamano={36} color={colores.verdeOscuro} />
        </View>
        <View style={styles.datosUsuario}>
          <Text style={styles.nombre}>{vm.nombre}</Text>
          <Text style={styles.correo}>{vm.correo}</Text>
          <View style={styles.chip}>
            <Icono nombre="leaf-outline" tamano={13} color={colores.verde} />
            <Text style={styles.chipTexto}>{vm.plantas} plantas</Text>
          </View>
        </View>
      </View>

      <Text style={styles.seccion}>PREFERENCIAS</Text>
      <View style={styles.fila}>
        <Text style={styles.filaTexto}>Notificaciones</Text>
        <Switch
          value={vm.notificaciones}
          onValueChange={vm.alternarNotificaciones}
          trackColor={{ false: colores.borde, true: colores.verdeSuave }}
          thumbColor={colores.blanco}
        />
      </View>

      <Text style={styles.seccion}>CUENTA</Text>
      <Fila texto="Editar información" icono="create-outline" onPress={vm.irAEditar} />
      <Fila texto="Cambiar contraseña" icono="lock-closed-outline" onPress={vm.irACambiarContrasena} />

      <View style={styles.estadisticas}>
        <View style={styles.estadistica}>
          <Text style={styles.numero}>{vm.plantas}</Text>
          <Text style={styles.etiqueta}>Plantas</Text>
        </View>
        <View style={styles.estadistica}>
          <Text style={styles.numero}>{vm.cuidados}</Text>
          <Text style={styles.etiqueta}>Cuidados</Text>
        </View>
        <View style={styles.estadistica}>
          <Text style={styles.numero}>{vm.recordatorios}</Text>
          <Text style={styles.etiqueta}>Recordatorios</Text>
        </View>
      </View>

      <CustomButton titulo="Cerrar sesión" icono="log-out-outline" peligro onPress={vm.cerrarSesion} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: 20, paddingTop: 56, paddingBottom: 32 },
  titulo: { fontSize: 30, color: colores.verdeOscuro, fontFamily: fuenteTitulo, fontWeight: '700', marginBottom: 16 },
  tarjetaUsuario: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: colores.blanco,
    borderRadius: 26,
    padding: 16,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: colores.verdeClaro,
    justifyContent: 'center',
    alignItems: 'center',
  },
  datosUsuario: { flex: 1 },
  nombre: { fontSize: 20, fontWeight: '700', color: colores.verdeOscuro, fontFamily: fuenteTitulo },
  correo: { color: colores.textoSuave, marginTop: 2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor: colores.verdeClaro,
    borderRadius: 14,
    paddingVertical: 4,
    paddingHorizontal: 10,
    marginTop: 8,
  },
  chipTexto: { color: colores.verde, fontSize: 12, fontWeight: '600' },
  seccion: { fontSize: 12, color: colores.verde, fontWeight: '600', letterSpacing: 0.8, marginTop: 20, marginBottom: 10 },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colores.blanco,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  filaTexto: { flex: 1, fontSize: 16, color: colores.texto },
  estadisticas: {
    flexDirection: 'row',
    backgroundColor: colores.blanco,
    borderRadius: 22,
    paddingVertical: 16,
    marginTop: 12,
  },
  estadistica: { flex: 1, alignItems: 'center' },
  numero: { fontSize: 22, fontWeight: '700', color: colores.verdeOscuro, fontFamily: fuenteTitulo },
  etiqueta: { fontSize: 12, color: colores.textoSuave, marginTop: 2 },
});
