import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  enLinea: boolean;
  pendientes: number;
  sincronizando: boolean;
  onSincronizar: () => void;
}

// Aviso que indica si hay conexión y cuántos cambios faltan por sincronizar
export default function EstadoSincronizacion({ enLinea, pendientes, sincronizando, onSincronizar }: Props) {
  const palabra = pendientes === 1 ? 'cambio' : 'cambios';

  let texto = 'Todo sincronizado';
  let estilo = styles.ok;

  if (!enLinea) {
    texto =
      pendientes > 0
        ? `Sin conexión. ${pendientes} ${palabra} guardados en el celular.`
        : 'Sin conexión. Tus cambios se guardan en el celular.';
    estilo = styles.sinConexion;
  } else if (sincronizando) {
    texto = 'Sincronizando...';
    estilo = styles.pendiente;
  } else if (pendientes > 0) {
    texto = `${pendientes} ${palabra} por sincronizar`;
    estilo = styles.pendiente;
  }

  const puedeSincronizar = enLinea && pendientes > 0 && !sincronizando;

  return (
    <View style={[styles.contenedor, estilo]}>
      <Text style={styles.texto}>{texto}</Text>
      {puedeSincronizar && (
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
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 12,
  },
  ok: { backgroundColor: '#e3eee3' },
  pendiente: { backgroundColor: '#e1ecf7' },
  sinConexion: { backgroundColor: '#fff1cc' },
  texto: { flex: 1, color: '#1f2d21', fontSize: 14 },
  boton: { color: '#2f7d3b', fontWeight: '600', marginLeft: 12 },
});
