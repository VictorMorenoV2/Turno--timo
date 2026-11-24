/**
 * Cuadros: marco de trabajo para la programación de buses.
 * Cada ruta solo llama a una función de PostgreSQL (fn_...).
 *
 * GET    /api/cuadros?buscar=texto     fn_listar_cuadros
 * POST   /api/cuadros                  fn_crear_cuadro
 * GET    /api/cuadros/:id              fn_obtener_cuadro
 * PUT    /api/cuadros/:id              fn_actualizar_cuadro
 * DELETE /api/cuadros/:id              fn_eliminar_cuadro
 * POST   /api/cuadros/:id/copiar       fn_copiar_cuadro (cuadro nuevo en BORRADOR con la misma configuración)
 *
 * Datos de cada paso del cuadro:
 * GET    /api/cuadros/:id/patios          fn_listar_patios
 * GET    /api/cuadros/:id/trayectos       fn_listar_trayectos
 * GET    /api/cuadros/:id/tiempos-vacio   fn_listar_tiempos_vacio
 * GET    /api/cuadros/:id/frecuencias     fn_listar_frecuencias
 */
const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_listar_cuadros($1)', [req.query.buscar || '']);
    res.json(resultado.rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { nombre, descripcion } = req.body;
    const resultado = await db.query('SELECT * FROM fn_crear_cuadro($1, $2, $3)', [nombre, descripcion, req.usuario.id]);
    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

// Copia un cuadro existente (también uno bloqueado): patios, trayectos, tiempos en vacío y frecuencias
router.post('/:id/copiar', async (req, res, next) => {
  try {
    const { nombre, descripcion } = req.body;
    const resultado = await db.query('SELECT * FROM fn_copiar_cuadro($1, $2, $3, $4)', [
      req.params.id, nombre, descripcion, req.usuario.id,
    ]);
    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_obtener_cuadro($1)', [req.params.id]);
    res.json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { nombre, descripcion, estado } = req.body;
    const resultado = await db.query('SELECT * FROM fn_actualizar_cuadro($1, $2, $3, $4)', [
      req.params.id, nombre, descripcion, estado || 'BORRADOR',
    ]);
    res.json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('SELECT fn_eliminar_cuadro($1)', [req.params.id]);
    res.json({ mensaje: 'Cuadro eliminado' });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/patios', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_listar_patios($1)', [req.params.id]);
    res.json(resultado.rows);
  } catch (error) {
    next(error);
  }
});

router.get('/:id/trayectos', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_listar_trayectos($1)', [req.params.id]);
    res.json(resultado.rows);
  } catch (error) {
    next(error);
  }
});

router.get('/:id/tiempos-vacio', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_listar_tiempos_vacio($1)', [req.params.id]);
    res.json(resultado.rows);
  } catch (error) {
    next(error);
  }
});

router.get('/:id/frecuencias', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_listar_frecuencias($1)', [req.params.id]);
    res.json(resultado.rows);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
