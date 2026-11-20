const express = require('express');

const COLUMNAS = `id_planta, id_usuario, nombre, especie, descripcion,
  DATE_FORMAT(fecha_adquisicion, '%Y-%m-%d') AS fecha_adquisicion`;

module.exports = (db) => {
  const router = express.Router();

  // 2.1.1 REGISTRAR PLANTA 
  router.post('/', async (req, res) => {
    const { id_usuario, nombre, especie, fecha_adquisicion, descripcion } = req.body;

    if (!nombre || nombre.trim() === '') {
      return res.status(400).json({ mensaje: 'El nombre de la planta es obligatorio' });
    }

    try {
      await db.query(
        `INSERT INTO plantas (id_usuario, nombre, especie, descripcion, fecha_adquisicion)
         VALUES (?, ?, ?, ?, ?)`,
        [id_usuario, nombre.trim(), especie || null, descripcion || null, fecha_adquisicion || null]
      );
      res.status(201).json({ mensaje: 'Planta registrada' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  // 2.1.2 CONSULTAR PLANTAS 
  router.get('/', async (req, res) => {
    try {
      const [plantas] = await db.query(
        `SELECT ${COLUMNAS} FROM plantas
         WHERE id_usuario = ? AND activa = TRUE
         ORDER BY fecha_registro DESC`,
        [req.query.id_usuario]
      );
      res.json(plantas);
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  // 2.1.2 CONSULTAR UNA PLANTA 
  router.get('/:id', async (req, res) => {
    try {
      const [filas] = await db.query(
        `SELECT ${COLUMNAS} FROM plantas
         WHERE id_planta = ? AND id_usuario = ? AND activa = TRUE`,
        [req.params.id, req.query.id_usuario]
      );
      if (filas.length === 0) {
        return res.status(404).json({ mensaje: 'Planta no encontrada' });
      }
      res.json(filas[0]);
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  // 2.1.3 EDITAR PLANTA
  router.put('/:id', async (req, res) => {
    const { id_usuario, nombre, especie, fecha_adquisicion, descripcion } = req.body;

    if (!nombre || nombre.trim() === '') {
      return res.status(400).json({ mensaje: 'El nombre de la planta no puede quedar vacío' });
    }

    try {
      // Solo el dueño puede modificarla
      const [resultado] = await db.query(
        `UPDATE plantas
         SET nombre = ?, especie = ?, descripcion = ?, fecha_adquisicion = ?
         WHERE id_planta = ? AND id_usuario = ? AND activa = TRUE`,
        [nombre.trim(), especie || null, descripcion || null, fecha_adquisicion || null,
         req.params.id, id_usuario]
      );
      if (resultado.affectedRows === 0) {
        return res.status(404).json({ mensaje: 'Planta no encontrada' });
      }
      res.json({ mensaje: 'Planta actualizada' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  //  2.1.4 ELIMINAR PLANTA 
  // No borra el registro lo marca como inactivo y se guarda la fecha

  router.delete('/:id', async (req, res) => {
    try {
      const [resultado] = await db.query(
        `UPDATE plantas SET activa = FALSE, fecha_eliminacion = NOW()
         WHERE id_planta = ? AND id_usuario = ? AND activa = TRUE`,
        [req.params.id, req.query.id_usuario]
      );
      if (resultado.affectedRows === 0) {
        return res.status(404).json({ mensaje: 'Planta no encontrada' });
      }
      res.json({ mensaje: 'Planta eliminada' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  return router;
};
