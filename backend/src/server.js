/**
 * Punto de entrada del backend (API REST con Express).
 */
require('dotenv').config();
const express = require('express');
const verificarSesion = require('./middleware/verificarSesion');
const requierePermiso = require('./middleware/requierePermiso');

const app = express();
app.use(express.json());

// Ruta para comprobar que la API está funcionando
app.get('/api/salud', (req, res) => {
  res.json({ estado: 'ok' });
});

// Rutas públicas
app.use('/api/auth', require('./routes/auth'));

// Módulo Administración de Usuarios (cada ruta revisa su propio permiso)
app.use('/api/usuarios', verificarSesion, require('./routes/usuarios'));

// Módulo Programación de Buses: requiere sesión y el permiso MOD_BUSES
const permisoBuses = requierePermiso('MOD_BUSES');
app.use('/api/cuadros', verificarSesion, permisoBuses, require('./routes/cuadros'));
app.use('/api/patios', verificarSesion, permisoBuses, require('./routes/patios'));
app.use('/api/trayectos', verificarSesion, permisoBuses, require('./routes/trayectos'));
app.use('/api/tiempos-vacio', verificarSesion, permisoBuses, require('./routes/tiemposVacio'));
app.use('/api/frecuencias', verificarSesion, permisoBuses, require('./routes/frecuencias'));

// Manejo de errores que vienen de PostgreSQL
app.use((error, req, res, next) => {
  // Validaciones de nuestras funciones fn_... (RAISE EXCEPTION)
  if (error.code === 'P0001') {
    return res.status(400).json({ mensaje: error.message });
  }
  // Registro no encontrado (RAISE EXCEPTION ... USING ERRCODE = 'no_data_found')
  if (error.code === 'P0002') {
    return res.status(404).json({ mensaje: error.message });
  }
  // Datos con formato inválido (texto donde va un número, hora mal escrita, etc.)
  if (['22P02', '22007', '22008', '23502', '23503', '23514'].includes(error.code)) {
    return res.status(400).json({ mensaje: 'Los datos enviados no son válidos' });
  }

  console.error(error);
  res.status(500).json({ mensaje: 'Ocurrió un error en el servidor' });
});

const puerto = process.env.PORT || 4000;
app.listen(puerto, () => {
  console.log(`API de Turno Óptimo en http://localhost:${puerto}`);
});
