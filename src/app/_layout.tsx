import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'GrowSense' }} />
      <Stack.Screen name="login" options={{ title: 'Iniciar sesión', headerBackVisible: false }} />
      <Stack.Screen name="registro" options={{ title: 'Crear cuenta' }} />
      <Stack.Screen name="recuperar_contra" options={{ title: 'Recuperar contraseña' }} />
      <Stack.Screen name="editar_perfil" options={{ title: 'Editar perfil' }} />
      <Stack.Screen name="nueva_planta" options={{ title: 'Nueva planta' }} />
      <Stack.Screen name="infoPlanta" options={{ title: 'Información de la planta' }} />
      <Stack.Screen name="editar_planta" options={{ title: 'Editar planta' }} />
    </Stack>
  );
}
