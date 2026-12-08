import { Stack } from 'expo-router';
import { colores } from '../theme/colores';
import { fuenteTitulo } from '../theme/fuentes';

// barra superior crema con letras verde oscuro, las pestañas tienen su propia barra
export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colores.fondo },
        headerShadowVisible: false,
        headerTintColor: colores.verdeOscuro,
        headerTitleStyle: { fontFamily: fuenteTitulo, fontWeight: '700' },
        contentStyle: { backgroundColor: colores.fondo },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ title: 'Iniciar sesión', headerBackVisible: false }} />
      <Stack.Screen name="registro" options={{ title: 'Crear cuenta' }} />
      <Stack.Screen name="recuperar_contra" options={{ title: 'Cambiar contraseña' }} />
      <Stack.Screen name="editar_perfil" options={{ title: 'Editar perfil' }} />
      <Stack.Screen name="nueva_planta" options={{ title: 'Nueva planta' }} />
      <Stack.Screen name="infoPlanta" options={{ title: 'Información de la planta' }} />
      <Stack.Screen name="editar_planta" options={{ title: 'Editar planta' }} />
      <Stack.Screen name="historial_cuidados" options={{ title: 'Cuidados' }} />
      <Stack.Screen name="nuevo_cuidado" options={{ title: 'Registrar cuidado' }} />
      <Stack.Screen name="editar_cuidado" options={{ title: 'Editar cuidado' }} />
      <Stack.Screen name="recordatorios_planta" options={{ title: 'Recordatorios de la planta' }} />
      <Stack.Screen name="nuevo_recordatorio" options={{ title: 'Programar recordatorio' }} />
      <Stack.Screen name="editar_recordatorio" options={{ title: 'Modificar recordatorio' }} />
      <Stack.Screen name="observaciones" options={{ title: 'Observaciones' }} />
      <Stack.Screen name="nueva_observacion" options={{ title: 'Registrar observación' }} />
    </Stack>
  );
}
