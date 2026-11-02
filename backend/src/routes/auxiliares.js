/**
 * Tablas auxiliares: catálogos maestros de patios, trayectos, tiempos en vacío y frecuencias
 * que los cuadros pueden importar (copiar) en lugar de crearlos desde cero.
 *
 * Patios:          GET /patios      POST /patios      PUT /patios/:id      DELETE /patios/:id
 * Trayectos:       GET /trayectos   POST /trayectos   PUT /trayectos/:id   DELETE /trayectos/:id
 * Tiempos vacío:   GET /tiempos-vacio                 PUT /tiempos-vacio
 * Frecuencias:     GET /frecuencias POST /frecuencias                      DELETE /frecuencias/:id
 * Importar:        POST /importar/:cuadroId/patios    { ids: [...] }
 *                  POST /importar/:cuadroId/trayectos { ids: [...] }
 */
const express = require('express');
const db = require('../db');

const router = express.Router();

// Pequeña ayuda: ejecuta una consulta y responde con las filas (evita repetir try/catch)
function responder(consulta, obtenerParametros, unaFila = false) {
  return async (req, res, next) => {
    try {
      const resultado = await db.query(consulta, obtenerParametros(req));
      res.json(unaFila ? resultado.rows[0] || {} : resultado.rows);
    } catch (error) {
      next(error);
    }
  };
}

// ---------- Patios ----------
router.get('/patios', responder('SELECT * FROM fn_aux_listar_patios()', () => []));
router.post('/patios', responder('SELECT * FROM fn_aux_guardar_patio(NULL, $1, $2)',
  (req) => [req.body.nombre, req.body.cantidad_buses], true));
router.put('/patios/:id', responder('SELECT * FROM fn_aux_guardar_patio($1, $2, $3)',
  (req) => [req.params.id, req.body.nombre, req.body.cantidad_buses], true));
router.delete('/patios/:id', responder('SELECT fn_aux_eliminar_patio($1)', (req) => [req.params.id], true));

// ---------- Trayectos ----------
router.get('/trayectos', responder('SELECT * FROM fn_aux_listar_trayectos()', () => []));
router.post('/trayectos', responder('SELECT * FROM fn_aux_guardar_trayecto(NULL, $1, $2, $3, $4, $5)',
  (req) => [req.body.nombre, req.body.distancia_km, req.body.tiempo_minimo, req.body.tiempo_optimo, req.body.tiempo_maximo], true));
router.put('/trayectos/:id', responder('SELECT * FROM fn_aux_guardar_trayecto($1, $2, $3, $4, $5, $6)',
  (req) => [req.params.id, req.body.nombre, req.body.distancia_km, req.body.tiempo_minimo, req.body.tiempo_optimo, req.body.tiempo_maximo], true));
router.delete('/trayectos/:id', responder('SELECT fn_aux_eliminar_trayecto($1)', (req) => [req.params.id], true));

// ---------- Tiempos en vacío ----------
router.get('/tiempos-vacio', responder('SELECT * FROM fn_aux_listar_tiempos_vacio()', () => []));
router.put('/tiempos-vacio', responder('SELECT * FROM fn_aux_guardar_tiempo_vacio($1, $2, $3, $4, $5)',
  (req) => [req.body.aux_patio_id, req.body.aux_trayecto_id, req.body.tiempo_minimo, req.body.tiempo_optimo, req.body.tiempo_maximo], true));

// ---------- Frecuencias ----------
router.get('/frecuencias', responder('SELECT * FROM fn_aux_listar_frecuencias()', () => []));
router.post('/frecuencias', responder('SELECT * FROM fn_aux_crear_frecuencia($1, $2, $3, $4, $5, $6)',
  (req) => [req.body.aux_trayecto_id, req.body.hora_inicio, req.body.hora_fin,
    req.body.frecuencia_minima, req.body.frecuencia_optima, req.body.frecuencia_maxima], true));
router.delete('/frecuencias/:id', responder('SELECT fn_aux_eliminar_frecuencia($1)', (req) => [req.params.id], true));

// ---------- Importar a un cuadro ----------
router.post('/importar/:cuadroId/patios', responder('SELECT * FROM fn_importar_patios($1, $2)',
  (req) => [req.params.cuadroId, Array.isArray(req.body.ids) ? req.body.ids : []], true));
router.post('/importar/:cuadroId/trayectos', responder('SELECT * FROM fn_importar_trayectos($1, $2)',
  (req) => [req.params.cuadroId, Array.isArray(req.body.ids) ? req.body.ids : []], true));

module.exports = router;
