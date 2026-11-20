export const API_URL = 'http://192.168.1.77:3000';

// Función general para comunicarse con el servidor
export async function peticion(
  ruta: string,
  metodo: 'GET' | 'POST' | 'PUT' | 'DELETE',
  datos?: object
) {
  const respuesta = await fetch(API_URL + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: datos ? JSON.stringify(datos) : undefined,
  });

  const json = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(json.mensaje || 'Error en el servidor');
  }
  return json;
}