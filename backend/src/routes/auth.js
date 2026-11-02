/**
 * Autenticación (rutas públicas, no requieren sesión).
 * Todo se valida en PostgreSQL, contra la tabla "usuarios".
 * El login también devuelve los permisos del rol del usuario.
 *
 * POST /api/auth/login        { usuario, contrasena }                       fn_login
 * POST /api/auth/registro     { nombres, apellidos, tipo_documento, numero_documento,
 *                               fecha_nacimiento, correo, celular, usuario, contrasena }   fn_registrar_usuario
 * POST /api/auth/restablecer  { usuario, correo, numero_documento, nueva_contrasena }      fn_restablecer_contrasena
 */
const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const { usuario, contrasena } = req.body;
    const resultado = await db.query('SELECT * FROM fn_login($1, $2)', [usuario, contrasena]);

    const datosUsuario = resultado.rows[0];
    const token = jwt.sign(datosUsuario, process.env.JWT_SECRET, { expiresIn: '8h' });

    // Permisos del rol del usuario, para que el frontend sepa qué módulos mostrar
    const permisos = await db.query('SELECT * FROM fn_permisos_usuario($1)', [datosUsuario.id]);

    res.json({ token, usuario: datosUsuario, permisos: permisos.rows.map((fila) => fila.codigo) });
  } catch (error) {
    // Si fn_login rechaza el ingreso (RAISE EXCEPTION), se responde 401 con su mensaje
    if (error.code === 'P0001') {
      return res.status(401).json({ mensaje: error.message });
    }
    next(error);
  }
});

// Registro de un usuario nuevo. Si PostgreSQL rechaza algún dato,
// el manejador de errores de server.js responde 400 con el mensaje.
router.post('/registro', async (req, res, next) => {
  try {
    const {
      nombres, apellidos, tipo_documento, numero_documento,
      fecha_nacimiento, correo, celular, usuario, contrasena,
    } = req.body;

    const resultado = await db.query('SELECT * FROM fn_registrar_usuario($1, $2, $3, $4, $5, $6, $7, $8, $9)', [
      nombres, apellidos, tipo_documento, numero_documento,
      fecha_nacimiento, correo, celular, usuario, contrasena,
    ]);
    res.status(201).json({ mensaje: 'Usuario registrado correctamente', usuario: resultado.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.post('/restablecer', async (req, res, next) => {
  try {
    const { usuario, correo, numero_documento, nueva_contrasena } = req.body;
    const resultado = await db.query('SELECT fn_restablecer_contrasena($1, $2, $3, $4) AS mensaje', [
      usuario, correo, numero_documento, nueva_contrasena,
    ]);
    res.json({ mensaje: resultado.rows[0].mensaje });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
