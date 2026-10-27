/**
 * Trayectos de un cuadro (Paso 3) y sus tiempos de recorrido (Paso 4).
 * Las validaciones las hace PostgreSQL dentro de cada función.
 *
 * POST   /api/trayectos               { cuadro_id, nombre, distancia_km }   fn_guardar_trayecto (id NULL = crear)
 * PUT    /api/trayectos/:id           { nombre, distancia_km }              fn_guardar_trayecto (con id = actualizar)
 * PUT    /api/trayectos/:id/tiempos   { tiempo_minimo, tiempo_optimo, tiempo_maximo }   fn_guardar_tiempos_trayecto
 * DELETE /api/trayectos/:id                                                 fn_eliminar_trayecto
 */
const express = require('express');
const db = require('../db');

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const { cuadro_id, nombre, distancia_km } = req.body;
    const resultado = await db.query('SELECT * FROM fn_guardar_trayecto(NULL, $1, $2, $3)', [cuadro_id, nombre, distancia_km]);
    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { nombre, distancia_km } = req.body;
    const resultado = await db.query('SELECT * FROM fn_guardar_trayecto($1, NULL, $2, $3)', [req.params.id, nombre, distancia_km]);
    res.json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id/tiempos', async (req, res, next) => {
  try {
    const { tiempo_minimo, tiempo_optimo, tiempo_maximo } = req.body;
    const resultado = await db.query('SELECT * FROM fn_guardar_tiempos_trayecto($1, $2, $3, $4)', [
      req.params.id, tiempo_minimo, tiempo_optimo, tiempo_maximo,
    ]);
    res.json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('SELECT fn_eliminar_trayecto($1)', [req.params.id]);
    res.json({ mensaje: 'Trayecto eliminado' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
