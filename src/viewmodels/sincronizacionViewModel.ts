import NetInfo from '@react-native-community/netinfo';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { alTerminarSincronizacion, contarCambiosPendientes, sincronizar } from '../services/syncService';

// Estado de la conexión y de la cola de sincronización para el aviso de la pantalla principal
export function useSincronizacionViewModel() {
  const [enLinea, setEnLinea] = useState(true);
  const [pendientes, setPendientes] = useState(0);
  const [sincronizando, setSincronizando] = useState(false);

  const actualizarPendientes = useCallback(async () => {
    setPendientes(await contarCambiosPendientes());
  }, []);

  const sincronizarAhora = useCallback(async () => {
    setSincronizando(true);
    await sincronizar();
    setSincronizando(false);
  }, []);

  // Cada vez que la pantalla aparece, se vuelve a contar lo que hay pendiente
  useFocusEffect(
    useCallback(() => {
      actualizarPendientes();
    }, [actualizarPendientes])
  );

  useEffect(() => {
    // Al terminar una sincronización se actualiza el contador
    const dejarDeEscuchar = alTerminarSincronizacion(actualizarPendientes);

    // NetInfo avisa cada vez que cambia la conexión y una vez al empezar, Cuando hay conexión también se sincroniza solo
    const cancelarRed = NetInfo.addEventListener((estado) => {
      const conectado = estado.isConnected === true;
      setEnLinea(conectado);
      if (conectado) sincronizarAhora();
    });

    return () => {
      dejarDeEscuchar();
      cancelarRed();
    };
  }, [actualizarPendientes, sincronizarAhora]);

  return { enLinea, pendientes, sincronizando, sincronizarAhora };
}
