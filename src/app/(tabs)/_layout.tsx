import { Tabs } from 'expo-router';
import Icono from '../../components/ui/icono';
import { colores } from '../../theme/colores';

// barra de pestañas de abajo, Plantas, Recordatorios y Perfil
export default function PestanasLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colores.verdeOscuro,
        tabBarInactiveTintColor: colores.textoSuave,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarStyle: { backgroundColor: colores.blanco, borderTopWidth: 0, height: 64, paddingTop: 6, paddingBottom: 8 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Plantas',
          tabBarIcon: ({ color, focused }) => (
            <Icono nombre={focused ? 'home' : 'home-outline'} tamano={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="recordatorios"
        options={{
          title: 'Recordatorios',
          tabBarIcon: ({ color, focused }) => (
            <Icono nombre={focused ? 'notifications' : 'notifications-outline'} tamano={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, focused }) => (
            <Icono nombre={focused ? 'person' : 'person-outline'} tamano={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
