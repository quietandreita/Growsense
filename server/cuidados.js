const express = require('express');

//
// Rutas de CUIDADOS, las usa la sincronización offline first de la app
// Quedan disponibles bajo plantas cuidados, porque el archivo plantas las conecta
//
// Igual que las plantas, cada cuidado se identifica con un uuid que crea
// el celular Un cuidado pertenece a una planta, y la planta a un usuario
// por eso siempre se revisa que la planta sea del usuario que lo pide
//

// Revisa que la fecha tenga formato AAAA MM DD, que exista de verdad y que no sea futura
// Regresa el mensaje de error, o si todo está bien
function revisarFecha(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) {
    return 'La fecha debe tener el formato AAAA-MM-DD';
  }
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const real = new Date(Date.UTC(anio, mes - 1, dia));
  if (real.getUTCFullYear() !== anio || real.getUTCMonth() !== mes - 1 || real.getUTCDate() !== dia) {
    return 'La fecha no existe';
  }
  // Se permite hasta mañana por si el celular y el servidor están en zonas horarias distintas
  const limite = new Date();
  limite.setDate(limite.getDate() + 1);
  const textoLimite = limite.toISOString().slice(0, 10);
  if (fecha > textoLimite) {
    return 'La fecha no puede ser posterior a la fecha actual';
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

  // Revisa que el tipo de cuidado exista
  async function tipoValido(idTipo) {
    const [filas] = await db.query('SELECT id_tipo_cuidado FROM tipos_cuidado WHERE id_tipo_cuidado = ?', [
      idTipo,
    ]);
    return filas.length > 0;
  }

  // TIPOS DE CUIDADO, riego, fertilización
  router.get('/tipos', async (req, res) => {
    try {
      const [tipos] = await db.query(
        'SELECT id_tipo_cuidado AS id, nombre FROM tipos_cuidado ORDER BY id_tipo_cuidado'
      );
      res.json(tipos);
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  // REGISTRAR CUIDADO
  // Es idempotente, si la app reintenta el envío, el cuidado no se duplica porque el uuid ya existe
  router.post('/', async (req, res) => {
    const { uuid, id_usuario, uuid_planta, id_tipo_cuidado, fecha_cuidado, descripcion } = req.body;

    if (!uuid) return res.status(400).json({ mensaje: 'Falta el identificador del cuidado' });

    const errorFecha = revisarFecha(fecha_cuidado);
    if (errorFecha !== '') return res.status(400).json({ mensaje: errorFecha });

    try {
      if (!(await tipoValido(id_tipo_cuidado))) {
        return res.status(400).json({ mensaje: 'El tipo de cuidado no es válido' });
      }

      // Todo cuidado debe pertenecer a una planta existente, y no eliminada
      const planta = await buscarPlanta(uuid_planta, id_usuario);
      if (!planta) {
        return res.status(404).json({ mensaje: 'La planta no existe o fue eliminada' });
      }

      const [existentes] = await db.query(
        `SELECT c.id_cuidado, p.id_usuario
         FROM cuidados c JOIN plantas p ON p.id_planta = c.id_planta
         WHERE c.uuid = ?`,
        [uuid]
      );

      if (existentes.length > 0) {
        // El reintento de un cuidado que ya se guardó, se actualiza con los datos recibidos
        if (existentes[0].id_usuario !== Number(id_usuario)) {
          return res.status(403).json({ mensaje: 'Ese cuidado pertenece a otro usuario' });
        }
        await db.query(
          'UPDATE cuidados SET id_tipo_cuidado = ?, fecha_cuidado = ?, descripcion = ? WHERE uuid = ?',
          [id_tipo_cuidado, fecha_cuidado, descripcion || null, uuid]
        );
        return res.json({ mensaje: 'Cuidado registrado' });
      }

      await db.query(
        `INSERT INTO cuidados (uuid, id_planta, id_tipo_cuidado, fecha_cuidado, descripcion)
         VALUES (?, ?, ?, ?, ?)`,
        [uuid, planta.id_planta, id_tipo_cuidado, fecha_cuidado, descripcion || null]
      );
      res.status(201).json({ mensaje: 'Cuidado registrado' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  // CONSULTAR HISTORIAL
  // Regresa los cuidados activos de TODAS las plantas activas del usuario
  // La app los guarda en SQLite y ahí los separa por planta
  router.get('/', async (req, res) => {
    try {
      const [cuidados] = await db.query(
        `SELECT c.uuid,
                p.uuid AS uuid_planta,
                c.id_tipo_cuidado,
                DATE_FORMAT(c.fecha_cuidado, '%Y-%m-%d') AS fecha_cuidado,
                c.descripcion
         FROM cuidados c
         JOIN plantas p ON p.id_planta = c.id_planta
         WHERE p.id_usuario = ? AND p.activa = TRUE AND c.activo = TRUE
         ORDER BY c.fecha_cuidado DESC, c.id_cuidado DESC`,
        [req.query.id_usuario]
      );
      res.json(cuidados);
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  // EDITAR CUIDADO
  router.put('/:uuid', async (req, res) => {
    const { id_usuario, id_tipo_cuidado, fecha_cuidado, descripcion } = req.body;

    const errorFecha = revisarFecha(fecha_cuidado);
    if (errorFecha !== '') return res.status(400).json({ mensaje: errorFecha });

    try {
      if (!(await tipoValido(id_tipo_cuidado))) {
        return res.status(400).json({ mensaje: 'El tipo de cuidado no es válido' });
      }

      // Solo se editan registros que existen, que son del usuario y no están eliminados
      const [existentes] = await db.query(
        `SELECT c.id_cuidado
         FROM cuidados c JOIN plantas p ON p.id_planta = c.id_planta
         WHERE c.uuid = ? AND p.id_usuario = ? AND p.activa = TRUE AND c.activo = TRUE`,
        [req.params.uuid, id_usuario]
      );
      if (existentes.length === 0) {
        return res.status(404).json({ mensaje: 'Cuidado no encontrado' });
      }

      await db.query(
        'UPDATE cuidados SET id_tipo_cuidado = ?, fecha_cuidado = ?, descripcion = ? WHERE uuid = ?',
        [id_tipo_cuidado, fecha_cuidado, descripcion || null, req.params.uuid]
      );
      res.json({ mensaje: 'Cuidado actualizado' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  // ELIMINAR CUIDADO, eliminación lógica
  router.delete('/:uuid', async (req, res) => {
    const idUsuario = req.query.id_usuario;
    try {
      const [existentes] = await db.query(
        `SELECT p.id_usuario
         FROM cuidados c JOIN plantas p ON p.id_planta = c.id_planta
         WHERE c.uuid = ? AND c.activo = TRUE`,
        [req.params.uuid]
      );
      if (existentes.length === 0) {
        return res.status(404).json({ mensaje: 'Cuidado no encontrado' });
      }
      // Solo el propietario puede eliminar el registro
      if (existentes[0].id_usuario !== Number(idUsuario)) {
        return res.status(403).json({ mensaje: 'Solo el propietario puede eliminar este registro' });
      }

      await db.query('UPDATE cuidados SET activo = FALSE, fecha_eliminacion = NOW() WHERE uuid = ?', [
        req.params.uuid,
      ]);
      res.json({ mensaje: 'Cuidado eliminado' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  return router;
};
