const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

const app = express();

// Muestra cada petición que llega, útil para depurar
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

app.use(cors());
app.use(express.json());

// Muestra cada petición que llega para depurar
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

// Conexión a MySQL
// const db = mysql.createPool({
//   host: 'localhost',
//   user: 'root',
//   password: 'Itesz.123',
//   database: 'GrowSense',
// });

// Conexión a MySQL. Con Docker los datos llegan por variables de entorno
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Itesz.123',
  database: process.env.DB_NAME || 'GrowSense',
});

// Para comprobar que el servidor y la base responden
app.get('/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ ok: true, db: 'mysql' });
  } catch (error) {
    res.status(500).json({ ok: false, db: 'mysql' });
  }
});

// Rutas de plantas, y dentro de ellas cuidados y recordatorios
const rutasPlantas = require('./plantas');
app.use('/plantas', rutasPlantas(db));
const ROL_USUARIO = 2; // En la tabla roles, 1 ADMIN, 2 USUARIO

// REGISTRAR USUARIO
app.post('/registro', async (req, res) => {
  const { nombre, apellido, correo, contrasena } = req.body;
  try {
    const contrasenaCifrada = await bcrypt.hash(contrasena, 10);
    await db.query(
      'INSERT INTO usuarios (id_rol, nombre, apellido, correo, contrasena) VALUES (?, ?, ?, ?, ?)',
      [ROL_USUARIO, nombre, apellido, correo, contrasenaCifrada]
    );
    res.status(201).json({ mensaje: 'Usuario registrado' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ mensaje: 'Ese correo ya está registrado' });
    }
    console.error(error);
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
});

// INICIAR SESIÓN
app.post('/login', async (req, res) => {
  const { correo, contrasena } = req.body;
  try {
    const [filas] = await db.query(
      'SELECT * FROM usuarios WHERE correo = ? AND estatus = TRUE',
      [correo]
    );
    if (filas.length === 0) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }

    const usuario = filas[0];
    const correcta = await bcrypt.compare(contrasena, usuario.contrasena);
    if (!correcta) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }

    // Nunca regresamos la contraseña al celular
    res.json({
      id_usuario: usuario.id_usuario,
      id_rol: usuario.id_rol,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      correo: usuario.correo,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
});

// EDITAR INFORMACIÓN
app.put('/usuarios/:id', async (req, res) => {
  const { nombre, apellido, correo } = req.body;
  try {
    await db.query(
      'UPDATE usuarios SET nombre = ?, apellido = ?, correo = ? WHERE id_usuario = ?',
      [nombre, apellido, correo, req.params.id]
    );
    res.json({ mensaje: 'Información actualizada' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ mensaje: 'Ese correo ya está en uso' });
    }
    console.error(error);
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
});

// RECUPERAR CONTRASEÑA
// Versión sencilla para el sprint, se cambia la contraseña con solo el correo
// En una app real se enviaría un código o enlace al correo
app.post('/recuperar', async (req, res) => {
  const { correo, nuevaContrasena } = req.body;
  try {
    const contrasenaCifrada = await bcrypt.hash(nuevaContrasena, 10);
    const [resultado] = await db.query(
      'UPDATE usuarios SET contrasena = ? WHERE correo = ?',
      [contrasenaCifrada, correo]
    );
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'No existe una cuenta con ese correo' });
    }
    res.json({ mensaje: 'Contraseña actualizada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
});

// app.listen(3000, () => console.log('Servidor listo en http://localhost:3000'));

const PUERTO = Number(process.env.PORT || 3000);
app.listen(PUERTO, '0.0.0.0', () => console.log(`Servidor listo en http://localhost:${PUERTO}`));
