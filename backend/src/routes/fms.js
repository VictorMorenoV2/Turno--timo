/**
 * Mini FMS: muestra las programaciones confirmadas (cuadros con buses y conductores asignados).
 *
 * GET /programaciones       lista de programaciones confirmadas        fn_fms_listar
 * GET /programaciones/:id   solución de buses + reparto de conductores fn_obtener_programacion / fn_obtener_solucion / fn_fms_asignaciones
 */
const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/programaciones', async (req, res, next) => {
  try {
    res.json((await db.query('SELECT * FROM fn_fms_listar()')).rows);
  } catch (error) {
    next(error);
  }
});

router.get('/programaciones/:id', async (req, res, next) => {
  try {
    const programacion = (await db.query('SELECT * FROM fn_obtener_programacion($1)', [req.params.id])).rows[0];
    if (programacion.estado !== 'CONFIRMADA') {
      return res.status(404).json({ mensaje: 'La programación todavía no está confirmada' });
    }
    const solucion = (await db.query('SELECT * FROM fn_obtener_solucion($1)', [programacion.solucion_id])).rows[0];
    const asignaciones = (await db.query('SELECT * FROM fn_fms_asignaciones($1)', [req.params.id])).rows;
    res.json({ programacion, solucion, asignaciones });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
