/**
 * Tiempos en vacío (Paso 4): lo que tarda un bus desde un patio
 * hasta el inicio de un trayecto, sin pasajeros.
 *
 * PUT /api/tiempos-vacio   { patio_id, trayecto_id, tiempo_minimo, tiempo_optimo, tiempo_maximo }
 * Llama a fn_guardar_tiempo_vacio: crea el registro o lo actualiza si ya existe.
 */
const express = require('express');
const db = require('../db');

const router = express.Router();

router.put('/', async (req, res, next) => {
  try {
    const { patio_id, trayecto_id, tiempo_minimo, tiempo_optimo, tiempo_maximo } = req.body;
    const resultado = await db.query('SELECT * FROM fn_guardar_tiempo_vacio($1, $2, $3, $4, $5)', [
      patio_id, trayecto_id, tiempo_minimo, tiempo_optimo, tiempo_maximo,
    ]);
    res.json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
