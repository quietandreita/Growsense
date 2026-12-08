const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Carpeta donde se guardan las fotos, se crea sola si no existe
const CARPETA_FOTOS = path.join(__dirname, 'uploads');
if (!fs.existsSync(CARPETA_FOTOS)) fs.mkdirSync(CARPETA_FOTOS);

// Cada foto se guarda con un nombre único para que no se encimen
const almacenamiento = multer.diskStorage({
  destination: CARPETA_FOTOS,
  filename: (req, archivo, cb) => {
    const nombreUnico = Date.now() + '-' + Math.round(Math.random() * 1e6);
    cb(null, nombreUnico + path.extname(archivo.originalname).toLowerCase());
  },
});

const subir = multer({
  storage: almacenamiento,
  limits: { fileSize: 5 * 1024 * 1024 }, // máximo 5 MB
  // Solo imágenes, se revisa el tipo, o la extensión si el tipo llega vacío
  fileFilter: (req, archivo, cb) => {
    const esImagen =
      archivo.mimetype.startsWith('image/') ||
      /\.(jpe?g|png|webp|heic|gif)$/i.test(archivo.originalname);
    cb(null, esImagen);
  },
});

// Recibe la foto, campo foto y responde con JSON si algo sale mal
function recibirFoto(req, res, next) {
  subir.single('foto')(req, res, (error) => {
    if (error) {
      console.error('Error al subir la foto:', error.code, error.message);
      return res.status(400).json({ mensaje: 'No se pudo subir la foto: ' + (error.code || error.message) });
    }
    next();
  });
}

// Borra un archivo de la carpeta de fotos, si existe
function borrarFoto(nombreArchivo) {
  if (nombreArchivo) {
    fs.unlink(path.join(CARPETA_FOTOS, nombreArchivo), () => {});
  }
}

// Columnas que se regresan a la app
// La fecha se formatea aquí para evitar problemas de zona horaria
const COLUMNAS = `uuid, id_usuario, nombre, especie, descripcion, foto,
  DATE_FORMAT(fecha_adquisicion, '%Y-%m-%d') AS fecha_adquisicion`;

// 
// Estas rutas las usa la SINCRONIZACIÓN de la app, offline first
// La planta se identifica con su uuid, un identificador que crea el
// celular, así puede registrarse sin conexión y subirse después
// 
module.exports = (db) => {
  const router = express.Router();

  // Las fotos se pueden ver en, plantas fotos NOMBRE ARCHIVO
  router.use('/fotos', express.static(CARPETA_FOTOS));

  // Las rutas de cuidados viven en el archivo cuidados y quedan en plantas cuidados
  // Se conectan aquí para no tener que modificar el archivo index
  router.use('/cuidados', require('./cuidados')(db));
  router.use('/recordatorios', require('./recordatorios')(db));
  router.use('/observaciones', require('./observaciones')(db));

  // CREAR PLANTA
  // Es idempotente, si la app reintenta por ejemplo, se cayó la red justo
  // después de guardar, la planta no se duplica porque el uuid ya existe
  router.post('/', recibirFoto, async (req, res) => {
    const { uuid, id_usuario, nombre, especie, fecha_adquisicion, descripcion } = req.body;
    const fotoNueva = req.file ? req.file.filename : null;

    if (!uuid) {
      borrarFoto(fotoNueva);
      return res.status(400).json({ mensaje: 'Falta el identificador de la planta' });
    }
    if (!nombre || nombre.trim() === '') {
      borrarFoto(fotoNueva);
      return res.status(400).json({ mensaje: 'El nombre de la planta es obligatorio' });
    }

    try {
      const [existentes] = await db.query('SELECT id_usuario, foto FROM plantas WHERE uuid = ?', [uuid]);

      if (existentes.length > 0) {
        // Ya existía, solo la actualizamos, y solo si es del mismo usuario
        if (String(existentes[0].id_usuario) !== String(id_usuario)) {
          borrarFoto(fotoNueva);
          return res.status(403).json({ mensaje: 'Esa planta pertenece a otro usuario' });
        }
        await db.query(
          `UPDATE plantas
           SET nombre = ?, especie = ?, descripcion = ?, fecha_adquisicion = ?, foto = COALESCE(?, foto)
           WHERE uuid = ?`,
          [nombre.trim(), especie || null, descripcion || null, fecha_adquisicion || null, fotoNueva, uuid]
        );
        if (fotoNueva) borrarFoto(existentes[0].foto);
        return res.json({ mensaje: 'Planta registrada', foto: fotoNueva || existentes[0].foto });
      }

      await db.query(
        `INSERT INTO plantas (uuid, id_usuario, nombre, especie, descripcion, fecha_adquisicion, foto)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [uuid, id_usuario, nombre.trim(), especie || null, descripcion || null, fecha_adquisicion || null, fotoNueva]
      );
      res.status(201).json({ mensaje: 'Planta registrada', foto: fotoNueva });
    } catch (error) {
      borrarFoto(fotoNueva);
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  // LISTAR PLANTAS DEL USUARIO
  // La app la usa para bajar lo que haya en el servidor, otro celular, reinstalación
  router.get('/', async (req, res) => {
    try {
      const [plantas] = await db.query(
        `SELECT ${COLUMNAS} FROM plantas
         WHERE id_usuario = ? AND activa = TRUE
         ORDER BY fecha_registro ASC`,
        [req.query.id_usuario]
      );
      res.json(plantas);
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  // EDITAR PLANTA
  router.put('/:uuid', recibirFoto, async (req, res) => {
    const { id_usuario, nombre, especie, fecha_adquisicion, descripcion } = req.body;
    const fotoNueva = req.file ? req.file.filename : null;

    if (!nombre || nombre.trim() === '') {
      borrarFoto(fotoNueva);
      return res.status(400).json({ mensaje: 'El nombre de la planta no puede quedar vacío' });
    }

    try {
      // Guardamos el nombre de la foto anterior para borrarla si la reemplazan
      const [antes] = await db.query(
        'SELECT foto FROM plantas WHERE uuid = ? AND id_usuario = ?',
        [req.params.uuid, id_usuario]
      );

      // Con id usuario en el WHERE, solo el dueño puede modificarla
      // COALESCE, si no llega foto nueva, se conserva la que ya tenía
      const [resultado] = await db.query(
        `UPDATE plantas
         SET nombre = ?, especie = ?, descripcion = ?, fecha_adquisicion = ?,
             foto = COALESCE(?, foto)
         WHERE uuid = ? AND id_usuario = ? AND activa = TRUE`,
        [nombre.trim(), especie || null, descripcion || null, fecha_adquisicion || null,
         fotoNueva, req.params.uuid, id_usuario]
      );

      if (resultado.affectedRows === 0) {
        borrarFoto(fotoNueva);
        return res.status(404).json({ mensaje: 'Planta no encontrada' });
      }

      if (fotoNueva && antes.length > 0) borrarFoto(antes[0].foto);
      res.json({ mensaje: 'Planta actualizada', foto: fotoNueva || (antes.length > 0 ? antes[0].foto : null) });
    } catch (error) {
      borrarFoto(fotoNueva);
      console.error(error);
      res.status(500).json({ mensaje: 'Error en el servidor' });
    }
  });

  // ELIMINAR PLANTA
  // No se borra el registro, se marca como inactivo y se guarda la fecha
  router.delete('/:uuid', async (req, res) => {
    try {
      const [resultado] = await db.query(
        `UPDATE plantas SET activa = FALSE, fecha_eliminacion = NOW()
         WHERE uuid = ? AND id_usuario = ? AND activa = TRUE`,
        [req.params.uuid, req.query.id_usuario]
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
