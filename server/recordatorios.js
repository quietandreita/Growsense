const express = require('express');

//
// Rutas de RECORDATORIOS, las usa la sincronización offline first de la app
// Quedan disponibles bajo plantas recordatorios, porque el archivo plantas las conecta
//
// Un recordatorio dice, a esta planta le toca este cuidado cada N días
// Solo puede haber UNO por planta y tipo de cuidado, así no se duplican
// La app calcula la próxima fecha y la manda, el servidor solo la guarda
//

function revisarDatos({ frecuencia_dias, proxima_fecha }) {
  const frecuencia = Number(frecuencia_dias);
  if (!Number.isInteger(frecuencia) || frecuencia <= 0) {
    return 'La frecuencia debe ser un número de días mayor a cero';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(proxima_fecha || '')) {
    return 'La próxima fecha debe tener el formato AAAA-MM-DD';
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

  // PROGRAMAR RECORDATORIO, y establecer su frecuencia
  // Es idempotente, si la app reintenta el envío, no se duplica porque el uuid ya existe
  router.post('/', async (req, res) => {
    const { uuid, id_usuario, uuid_planta, id_tipo_cuidado, frecuencia_dias, activo, proxima_fecha, fecha_creacion } =
      req.body;

    if (!uuid) return res.status(400).json({ mensaje: 'Falta el identificador del recordatorio' });

    const errorDatos = revisarDatos(req.body);
    if (errorDatos !== '') return res.status(400).json({ mensaje: errorDatos });

    try {
      const [tipos] = await db.query('SELECT id_tipo_cuidado FROM tipos_cuidado WHERE id_tipo_cuidado = ?', [
        id_tipo_cuidado,
      ]);
      if (tipos.length === 0) return res.status(400).json({ mensaje: 'El tipo de cuidado no es válido' });

      // El recordatorio debe asociarse a una planta existente
      const planta = await buscarPlanta(uuid_planta, id_usuario);
      if (!planta) return res.status(404).json({ mensaje: 'La planta no existe o fue eliminada' });

      // No se permiten recordatorios duplicados para el mismo cuidado de la misma planta
      const [duplicados] = await db.query(
        'SELECT uuid FROM recordatorios WHERE id_planta = ? AND id_tipo_cuidado = ? AND uuid <> ?',
        [planta.id_planta, id_tipo_cuidado, uuid]
      );
      if (duplicados.length > 0) {
        return res.status(409).json({ mensaje: 'Ya existe un recordatorio de ese cuidado para esta planta' });
      }

      const [existentes] = await db.query(
        `SELECT r.id_recordatorio, p.id_usuario
         FROM recordatorios r JOIN plantas p ON p.id_planta = r.id_planta
         WHERE r.uuid = ?`,
        [uuid]
      );

      if (existentes.length > 0) {
        if (existentes[0].id_usuario !== Number(id_usuario)) {
          return res.status(403).json({ mensaje: 'Ese recordatorio pertenece a otro usuario' });
        }
        await db.query(
          'UPDATE recordatorios SET frecuencia_dias = ?, proxima_fecha = ?, activo = ? WHERE uuid = ?',
          [frecuencia_dias, proxima_fecha, activo ? 1 : 0, uuid]
        );
        return res.json({ mensaje: 'Recordatorio guardado' });
      }

      await db.query(
        `INSERT INTO recordatorios
           (uuid, id_planta, id_tipo_cuidado, frecuencia_dias, proxima_fecha, activo, fecha_creacion)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [uuid, planta.id_planta, id_tipo_cuidado, frecuencia_dias, proxima_fecha, activo ? 1 : 0, fecha_creacion]
      );
      res.status(201).json({ mensaje: 'Recordatorio programado' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  // CONSULTAR
  // Regresa los recordatorios de las plantas activas del usuario, solo plantas suyas
  router.get('/', async (req, res) => {
    try {
      const [recordatorios] = await db.query(
        `SELECT r.uuid,
                p.uuid AS uuid_planta,
                r.id_tipo_cuidado,
                r.frecuencia_dias,
                r.activo,
                DATE_FORMAT(r.fecha_creacion, '%Y-%m-%d') AS fecha_creacion
         FROM recordatorios r
         JOIN plantas p ON p.id_planta = r.id_planta
         WHERE p.id_usuario = ? AND p.activa = TRUE
         ORDER BY r.id_recordatorio`,
        [req.query.id_usuario]
      );
      res.json(recordatorios);
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  // MODIFICAR, frecuencia y ACTIVAR DESACTIVAR
  router.put('/:uuid', async (req, res) => {
    const { id_usuario, frecuencia_dias, activo, proxima_fecha } = req.body;

    const errorDatos = revisarDatos(req.body);
    if (errorDatos !== '') return res.status(400).json({ mensaje: errorDatos });

    try {
      // Solo se modifican recordatorios que existen y son del usuario
      const [existentes] = await db.query(
        `SELECT r.id_recordatorio
         FROM recordatorios r JOIN plantas p ON p.id_planta = r.id_planta
         WHERE r.uuid = ? AND p.id_usuario = ? AND p.activa = TRUE`,
        [req.params.uuid, id_usuario]
      );
      if (existentes.length === 0) {
        return res.status(404).json({ mensaje: 'Recordatorio no encontrado' });
      }

      // fecha modificacion se actualiza sola, así queda registrada cada modificación
      await db.query(
        'UPDATE recordatorios SET frecuencia_dias = ?, proxima_fecha = ?, activo = ? WHERE uuid = ?',
        [frecuencia_dias, proxima_fecha, activo ? 1 : 0, req.params.uuid]
      );
      res.json({ mensaje: 'Recordatorio actualizado' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  return router;
};
