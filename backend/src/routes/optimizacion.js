/**
 * Solución del cuadro (optimización).
 * Los datos y resultados se guardan en PostgreSQL; el cálculo lo hace services/optimizador.js.
 *
 * GET  /api/optimizacion/cuadros/:id/validar        fn_validar_cuadro
 * POST /api/optimizacion/cuadros/:id/optimizar      { iteraciones }  -> inicia una corrida
 * GET  /api/optimizacion/cuadros/:id/corridas       fn_listar_corridas
 * GET  /api/optimizacion/corridas/:id?desde=N       estado, iteraciones nuevas y soluciones
 * GET  /api/optimizacion/soluciones/:id             fn_obtener_solucion (con detalle)
 * PUT  /api/optimizacion/cuadros/:id/solucion       { solucion_id }  fn_confirmar_solucion (bloquea el cuadro)
 * GET  /api/optimizacion/cuadros/:id/bloqueo        fn_estado_bloqueo
 * GET  /api/optimizacion/cuadros-bloqueados         fn_listar_cuadros_bloqueados
 */
const express = require('express');
const db = require('../db');
const { optimizar } = require('../services/optimizador');

const router = express.Router();

router.get('/cuadros/:id/validar', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_validar_cuadro($1)', [req.params.id]);
    res.json(resultado.rows.map((fila) => fila.problema));
  } catch (error) {
    next(error);
  }
});

router.post('/cuadros/:id/optimizar', async (req, res, next) => {
  try {
    const cuadroId = Number(req.params.id);
    const iteraciones = Number(req.body.iteraciones) || 2000;

    // fn_iniciar_corrida valida el cuadro y que no haya otra corrida en proceso
    const corrida = await db.query('SELECT fn_iniciar_corrida($1, $2) AS id', [cuadroId, iteraciones]);
    const corridaId = corrida.rows[0].id;

    // Se responde de inmediato; la optimización sigue trabajando "en segundo plano"
    res.status(201).json({ corrida_id: corridaId });
    ejecutarCorrida(cuadroId, corridaId, iteraciones);
  } catch (error) {
    next(error);
  }
});

// Ejecuta el optimizador y va guardando todo en PostgreSQL
async function ejecutarCorrida(cuadroId, corridaId, iteraciones) {
  try {
    const datos = {
      patios: (await db.query('SELECT * FROM fn_listar_patios($1)', [cuadroId])).rows,
      trayectos: (await db.query('SELECT * FROM fn_listar_trayectos($1)', [cuadroId])).rows,
      tiemposVacio: (await db.query('SELECT * FROM fn_listar_tiempos_vacio($1)', [cuadroId])).rows,
      frecuencias: (await db.query('SELECT * FROM fn_listar_frecuencias($1)', [cuadroId])).rows,
    };

    const resultado = await optimizar(datos, iteraciones, {
      alIterar: (lote) => db.query('SELECT fn_guardar_iteraciones($1, $2)', [corridaId, JSON.stringify(lote)]),
      alMejorar: (s) =>
        db.query('SELECT fn_guardar_solucion($1, $2, $3, $4, $5, $6, $7)', [
          corridaId, s.iteracion, s.costo, s.busesUsados, s.totalViajes, s.minutosVacio, JSON.stringify(s.detalle),
        ]),
    });

    await db.query('SELECT fn_terminar_corrida($1, $2, $3, $4)', [
      corridaId, 'TERMINADA', resultado.mejorCosto, 'Optimización terminada',
    ]);
  } catch (error) {
    console.error('Error en la corrida', corridaId, error);
    await db.query('SELECT fn_terminar_corrida($1, $2, $3, $4)', [corridaId, 'ERROR', null, 'Error: ' + error.message])
      .catch(() => {});
  }
}

router.get('/cuadros/:id/corridas', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_listar_corridas($1)', [req.params.id]);
    res.json(resultado.rows);
  } catch (error) {
    next(error);
  }
});

// Estado de una corrida. "desde" = última iteración que ya tiene el navegador (para pedir solo las nuevas)
router.get('/corridas/:id', async (req, res, next) => {
  try {
    const corrida = await db.query('SELECT * FROM fn_obtener_corrida($1)', [req.params.id]);
    if (corrida.rows.length === 0) {
      return res.status(404).json({ mensaje: 'La corrida no existe' });
    }
    const iteraciones = await db.query('SELECT * FROM fn_listar_iteraciones($1, $2)', [req.params.id, Number(req.query.desde) || 0]);
    const soluciones = await db.query('SELECT * FROM fn_listar_soluciones($1)', [req.params.id]);
    res.json({ corrida: corrida.rows[0], iteraciones: iteraciones.rows, soluciones: soluciones.rows });
  } catch (error) {
    next(error);
  }
});

router.get('/soluciones/:id', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_obtener_solucion($1)', [req.params.id]);
    res.json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

// Confirma la solución definitiva: el cuadro queda BLOQUEADO (ya no se puede editar)
router.put('/cuadros/:id/solucion', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT fn_confirmar_solucion($1, $2, $3) AS mensaje', [
      req.params.id, req.body.solucion_id, req.usuario.id,
    ]);
    res.json({ mensaje: resultado.rows[0].mensaje });
  } catch (error) {
    next(error);
  }
});

// ¿El cuadro está bloqueado? quién lo confirmó, cuándo y con qué solución
router.get('/cuadros/:id/bloqueo', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_estado_bloqueo($1)', [req.params.id]);
    res.json(resultado.rows[0] || { bloqueado: false });
  } catch (error) {
    next(error);
  }
});

// Cuadros bloqueados (los usará el módulo de Programación de Conductores)
router.get('/cuadros-bloqueados', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_listar_cuadros_bloqueados()');
    res.json(resultado.rows);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
