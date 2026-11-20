import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Usuario } from '../models/usuarios';
import { cerrarSesion as cerrarSesionService, obtenerSesion } from '../services/authService';

// Maneja la sesión activa
export function useSesionViewModel() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  // Se ejecuta cada vez que la pantalla aparece 
  useFocusEffect(
    useCallback(() => {
      obtenerSesion().then((u) => {
        setUsuario(u);
        setCargando(false);
      });
    }, [])
  );

  const cerrarSesion = async () => {
    await cerrarSesionService();
    setUsuario(null);
  };

  return { usuario, cargando, cerrarSesion };
}
