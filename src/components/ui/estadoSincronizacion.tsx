import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores } from '../../theme/colores';
import Icono, { NombreIcono } from './icono';

interface Props {
  texto: string;
  tipo: 'ok' | 'pendiente' | 'sinConexion';
  mostrarBoton: boolean;
  onSincronizar: () => void;
}

// cada estado tiene su ícono y su color
const iconos: Record<Props['tipo'], NombreIcono> = {
  ok: 'cloud-done-outline',
  pendiente: 'sync-outline',
  sinConexion: 'cloud-offline-outline',
};
const fondos: Record<Props['tipo'], string> = {
  ok: colores.verdeClaro,
  pendiente: colores.rosaClaro,
  sinConexion: colores.aviso,
};

// aviso que muestra si hay conexión y cuántos cambios faltan por sincronizar
export default function EstadoSincronizacion({ texto, tipo, mostrarBoton, onSincronizar }: Props) {
  return (
    <View style={[styles.contenedor, { backgroundColor: fondos[tipo] }]}>
      <Icono nombre={iconos[tipo]} tamano={22} color={colores.verdeOscuro} />
      <Text style={styles.texto}>{texto}</Text>
      {mostrarBoton && (
        <Pressable onPress={onSincronizar}>
          <Text style={styles.boton}>Sincronizar ahora</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 12,
  },
  texto: { flex: 1, color: colores.texto, fontSize: 14 },
  boton: { color: colores.rosaOscuro, fontWeight: '700' },
});
