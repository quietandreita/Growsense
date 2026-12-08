import NetInfo from '@react-native-community/netinfo';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { etiquetaTipo } from '../models/cuidados';
import { Planta } from '../models/plantas';
import { describirProximaFecha, RecordatorioConPlanta, tocaAtender } from '../models/recordatorios';
import { Usuario } from '../models/usuarios';
import { obtenerSesion } from '../services/authService';
import { fotoParaMostrar } from '../services/fotoService';
import { listarPlantas } from '../services/plantaService';
import { listarTodosLosRecordatorios } from '../services/recordatorioService';
import { alTerminarSincronizacion, contarCambiosPendientes, motivoDeRechazo, sincronizar } from '../services/syncService';

// planta lista para mostrarse en la lista de la pantalla principal
export interface ItemPlanta {
  uuid: string;
  nombre: string;
  especie: string;
  fotoUri: string | null;
  pendiente: boolean;
  cuidado: { texto: string; tipo: string; urgente: boolean } | null; // el próximo cuidado
}

type TipoEstado = 'ok' | 'pendiente' | 'sinConexion';

// ViewModel de la pantalla principal, junta la sesión, las plantas y el estado de la sincronización
export function useInicioViewModel() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [plantas, setPlantas] = useState<Planta[]>([]);
  const [recordatorios, setRecordatorios] = useState<RecordatorioConPlanta[]>([]);
  const [error, setError] = useState('');
  const [enLinea, setEnLinea] = useState(true);
  const [pendientes, setPendientes] = useState(0);
  const [sincronizando, setSincronizando] = useState(false);
  const [rechazo, setRechazo] = useState('');

  // lee las plantas de SQLite
  const cargarPlantas = useCallback(async () => {
    try {
      setPlantas(await listarPlantas());
      setRecordatorios(await listarTodosLosRecordatorios());
      setError('');
    } catch (e: any) {
      setError(e.message);
    }
  }, []);

  const actualizarPendientes = useCallback(async () => {
    setPendientes(await contarCambiosPendientes());
    setRechazo(await motivoDeRechazo());
  }, []);

  const sincronizarAhora = useCallback(async () => {
    setSincronizando(true);
    await sincronizar();
    setSincronizando(false);
  }, []);

  // cada vez que la pantalla aparece se lee todo de nuevo
  useFocusEffect(
    useCallback(() => {
      obtenerSesion().then((u) => {
        setUsuario(u);
        setCargando(false);
      });
      cargarPlantas();
      actualizarPendientes();
    }, [cargarPlantas, actualizarPendientes])
  );

  useEffect(() => {
    // al terminar una sincronización se actualiza la lista y el contador
    const dejarDeEscuchar = alTerminarSincronizacion(() => {
      cargarPlantas();
      actualizarPendientes();
    });

    // NetInfo avisa cada vez que cambia la conexión, y una vez al empezar
    // cuando hay conexión se sincroniza solo
    const cancelarRed = NetInfo.addEventListener((estado) => {
      const conectado = estado.isConnected === true;
      setEnLinea(conectado);
      if (conectado) sincronizarAhora();
    });

    return () => {
      dejarDeEscuchar();
      cancelarRed();
    };
  }, [cargarPlantas, actualizarPendientes, sincronizarAhora]);

  // texto y color del aviso de sincronización
  const palabra = pendientes === 1 ? 'cambio' : 'cambios';
  let textoEstado = 'Todo sincronizado';
  let tipoEstado: TipoEstado = 'ok';
  if (!enLinea) {
    textoEstado =
      pendientes > 0
        ? `Sin conexión, ${pendientes} ${palabra} guardados en el celular`
        : 'Sin conexión, tus cambios se guardan en el celular';
    tipoEstado = 'sinConexion';
  } else if (sincronizando) {
    textoEstado = 'Sincronizando';
    tipoEstado = 'pendiente';
  } else if (pendientes > 0) {
    textoEstado = `${pendientes} ${palabra} por sincronizar`;
    if (rechazo !== '') textoEstado += `, el servidor respondió, ${rechazo}`;
    tipoEstado = 'pendiente';
  }

  // el próximo cuidado de cada planta, sale de sus recordatorios activos
  const activos = recordatorios.filter((r) => r.activo);
  const items: ItemPlanta[] = plantas.map((p) => {
    const proximo = activos.find((r) => r.uuid_planta === p.uuid); // la lista ya viene ordenada
    return {
      uuid: p.uuid,
      nombre: p.nombre,
      especie: p.especie || 'Sin tipo',
      fotoUri: fotoParaMostrar(p),
      pendiente: p.pendiente,
      cuidado: proximo
        ? {
            texto: `${etiquetaTipo(proximo.tipo)} — ${describirProximaFecha(proximo.proxima_fecha)}`,
            tipo: proximo.tipo,
            urgente: tocaAtender(proximo.proxima_fecha),
          }
        : null,
    };
  });

  // resumen de la parte de arriba
  const conCuidadoHoy = activos.filter((r) => tocaAtender(r.proxima_fecha));
  const plantasConPendiente = new Set(conCuidadoHoy.map((r) => r.uuid_planta));
  const resumen = {
    plantas: plantas.length,
    cuidadosHoy: conCuidadoHoy.length,
    enBuenEstado: plantas.filter((p) => !plantasConPendiente.has(p.uuid)).length,
  };

  const hora = new Date().getHours();
  const momento = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';

  return {
    cargando,
    sinSesion: !usuario,
    saludo: usuario ? `${momento}, ${usuario.nombre}` : '',
    resumen,
    items,
    error,
    textoEstado,
    tipoEstado,
    mostrarBotonSincronizar: enLinea && pendientes > 0 && !sincronizando,
    sincronizarAhora,
    irAPlanta: (uuid: string) => router.push({ pathname: '/infoPlanta', params: { id: uuid } }),
    irANuevaPlanta: () => router.push('/nueva_planta'),
  };
}
