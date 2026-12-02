export const API_URL = 'http://192.168.1.77:3000'; 

// Crea un error con datos extra
//  esErrorDeRed es true cuando no se pudo llegar al servidorsin internet o servidor apagado
//  estado es el código HTTP que respondió el servidor 404, 400, 500
function crearError(mensaje: string, extra: { esErrorDeRed?: boolean; estado?: number }): Error {
  return Object.assign(new Error(mensaje), extra);
}

// La sincronización usa estas dos funciones para decidir qué hacer ante un error
export function esErrorDeRed(error: unknown): boolean {
  return (error as { esErrorDeRed?: boolean })?.esErrorDeRed === true;
}

export function estadoHttp(error: unknown): number | undefined {
  return (error as { estado?: number })?.estado;
}

// Función general para comunicarse con el servidor 
// datos puede ser un objeto normal (se envía como JSON) o un FormData cuando se envía una foto
export async function peticion(
  ruta: string,
  metodo: 'GET' | 'POST' | 'PUT' | 'DELETE',
  datos?: object | FormData
) {
  const esFormulario = datos instanceof FormData;

   // Si el servidor no responde se cancela la petición
  // Subir una foto tarda más, por eso tiene más tiempo 
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), esFormulario ? 30000 : 10000);

  let respuesta: Response;
  try {
    respuesta = await fetch(API_URL + ruta, {
      method: metodo,
      // Con FormData NO se pone Content-Type porque React Native lo agrega solo
      headers: esFormulario ? undefined : { 'Content-Type': 'application/json' },
      body: datos ? (esFormulario ? datos : JSON.stringify(datos)) : undefined,
      signal: controlador.signal,
    });
  } catch (e: any) {
    if (e.name === 'AbortError') {
      throw crearError('El servidor no responde. Revisa que esté encendido y que API_URL tenga tu IP.', {
        esErrorDeRed: true,
      });
    }
    throw crearError('No se pudo conectar con el servidor.', { esErrorDeRed: true });
  } finally {
    clearTimeout(temporizador);
  }

  let json;
  try {
    json = await respuesta.json();
  } catch {
    throw crearError('El servidor respondió algo inesperado. Revisa que la ruta exista y reinicia el servidor.', {
      estado: respuesta.status,
    });
  }

  if (!respuesta.ok) {
    throw crearError(json.mensaje || 'Error en el servidor', { estado: respuesta.status });
  }
  return json;
}
