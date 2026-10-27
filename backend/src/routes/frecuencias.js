/**
 * Frecuencias (Paso 5): cada cuántos minutos sale un bus en un trayecto,
 * dentro de una franja horaria.
 *
 * POST   /api/frecuencias       { trayecto_id, hora_inicio, hora_fin,
 *                                 frecuencia_minima, frecuencia_optima, frecuencia_maxima }   fn_crear_frecuencia
 * DELETE /api/frecuencias/:id                                                                fn_eliminar_frecuencia
 */
const express = require('express');
const db = require('../db');

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const {
      trayecto_id, hora_inicio, hora_fin, frecuencia_minima, frecuencia_optima, frecuencia_maxima,
    } = req.body;
    const resultado = await db.query('SELECT * FROM fn_crear_frecuencia($1, $2, $3, $4, $5, $6)', [
      trayecto_id, hora_inicio, hora_fin, frecuencia_minima, frecuencia_optima, frecuencia_maxima,
    ]);
    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('SELECT fn_eliminar_frecuencia($1)', [req.params.id]);
    res.json({ mensaje: 'Frecuencia eliminada' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
