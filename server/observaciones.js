const express = require('express');

// 
// Rutas de OBSERVACIONES, las usa la sincronización offline first de la app
// Quedan disponibles bajo plantas observaciones, porque el archivo plantas las conecta
// 
// Cada observación se identifica con un uuid que crea el celular
// Una observación pertenece a una planta, y la planta a un usuario
// por eso siempre se revisa que la planta sea del usuario que lo pide
// 

// Revisa que la fecha tenga formato AAAA MM DD HH MM SS y que exista de verdad
// Regresa el mensaje de error, o texto vacío si todo está bien
function revisarFecha(fecha) {
  const partes = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(fecha || '');
  if (!partes) return 'La fecha debe tener el formato AAAA-MM-DD HH:MM:SS';

  const [anio, mes, dia] = partes.slice(1, 4).map(Number);
  const real = new Date(Date.UTC(anio, mes - 1, dia));
  if (real.getUTCFullYear() !== anio || real.getUTCMonth() !== mes - 1 || real.getUTCDate() !== dia) {
    return 'La fecha no existe';
  }
  return '';
}

module.exports = (db) => {
  const router = express.Router();

  // Devuelve la planta si existe, es del usuario y no está eliminada
  async function buscarPlanta(uuidPlanta, idUsuario) {
    const [filas] = await db.query(
      'SELECT id_planta FROM plantas WHERE uuid = ? AND id_usuario = ? AND activa = TRUE',
      [uuidPlanta, idUsuario]
    );
    return filas[0] || null;
  }

  // REGISTRAR OBSERVACIÓN
  // Es idempotente, si la app reintenta el envío, no se duplica porque el uuid ya existe
  router.post('/', async (req, res) => {
    const { uuid, id_usuario, uuid_planta, contenido, fecha_creacion } = req.body;

    if (!uuid) return res.status(400).json({ mensaje: 'Falta el identificador de la observación' });

    // El contenido no es obligatorio, pero si viene debe ser texto
    const texto = contenido === undefined || contenido === null ? '' : contenido;
    if (typeof texto !== 'string') return res.status(400).json({ mensaje: 'El contenido no es válido' });
    if (texto.length > 500) {
      return res.status(400).json({ mensaje: 'La observación no puede tener más de 500 caracteres' });
    }

    const errorFecha = revisarFecha(fecha_creacion);
    if (errorFecha !== '') return res.status(400).json({ mensaje: errorFecha });

    try {
      // Toda observación debe pertenecer a una planta existente, del usuario, y no eliminada
      const planta = await buscarPlanta(uuid_planta, id_usuario);
      if (!planta) return res.status(404).json({ mensaje: 'La planta no existe o fue eliminada' });

      const [existentes] = await db.query(
        `SELECT o.id_observacion
         FROM observaciones o JOIN plantas p ON p.id_planta = o.id_planta
         WHERE o.uuid = ? AND p.id_usuario = ?`,
        [uuid, id_usuario]
      );

      // Ya se había guardado, no se vuelve a insertar
      if (existentes.length > 0) return res.json({ mensaje: 'Observación registrada' });

      // Si el uuid existe pero es de otro usuario, no se permite
      const [ajenas] = await db.query('SELECT id_observacion FROM observaciones WHERE uuid = ?', [uuid]);
      if (ajenas.length > 0) {
        return res.status(403).json({ mensaje: 'Esa observación pertenece a otro usuario' });
      }

      await db.query(
        `INSERT INTO observaciones (uuid, id_planta, observacion, fecha_observacion)
         VALUES (?, ?, ?, ?)`,
        [uuid, planta.id_planta, texto, fecha_creacion]
      );
      res.status(201).json({ mensaje: 'Observación registrada' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  // CONSULTAR OBSERVACIONES
  // Regresa las observaciones activas de TODAS las plantas activas del usuario
  // Las eliminadas o invalidadas no se envían, la app las separa por planta
  router.get('/', async (req, res) => {
    try {
      const [observaciones] = await db.query(
        `SELECT o.uuid,
                p.uuid AS uuid_planta,
                o.observacion AS contenido,
                DATE_FORMAT(o.fecha_observacion, '%Y-%m-%d %H:%i:%s') AS fecha_creacion
         FROM observaciones o
         JOIN plantas p ON p.id_planta = o.id_planta
         WHERE p.id_usuario = ? AND p.activa = TRUE AND o.activo = TRUE
         ORDER BY o.fecha_observacion DESC, o.id_observacion DESC`,
        [req.query.id_usuario]
      );
      res.json(observaciones);
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  return router;
};
