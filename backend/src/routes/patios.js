/**
 * Patios de un cuadro (Paso 2).
 * Las validaciones las hace PostgreSQL dentro de fn_guardar_patio.
 *
 * POST   /api/patios        { cuadro_id, nombre, cantidad_buses }   fn_guardar_patio (id NULL = crear)
 * PUT    /api/patios/:id    { nombre, cantidad_buses }              fn_guardar_patio (con id = actualizar)
 * DELETE /api/patios/:id                                            fn_eliminar_patio
 */
const express = require('express');
const db = require('../db');

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const { cuadro_id, nombre, cantidad_buses } = req.body;
    const resultado = await db.query('SELECT * FROM fn_guardar_patio(NULL, $1, $2, $3)', [cuadro_id, nombre, cantidad_buses]);
    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { nombre, cantidad_buses } = req.body;
    const resultado = await db.query('SELECT * FROM fn_guardar_patio($1, NULL, $2, $3)', [req.params.id, nombre, cantidad_buses]);
    res.json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('SELECT fn_eliminar_patio($1)', [req.params.id]);
    res.json({ mensaje: 'Patio eliminado' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
