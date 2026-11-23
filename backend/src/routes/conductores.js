/**
 * Tablas auxiliares de Programación de Conductores.
 *
 * Conductores:  GET /?buscar=   POST /   PUT /:id   DELETE /:id
 * Novedades:    GET /novedades?conductor=   POST /novedades   DELETE /novedades/:id
 * Tiempos:      GET /:id/tiempos   PUT /:id/tiempos   { aux_patio_id, minutos }  (minutos null = usar el por defecto)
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

// Los 14 datos de un conductor, en el orden que espera fn_guardar_conductor
function datosConductor(body) {
  return [
    body.nombres, body.apellidos, body.tipo_documento, body.numero_documento, body.fecha_nacimiento,
    body.telefono, body.correo, body.direccion, body.contacto_emergencia, body.licencia_numero,
    body.licencia_categoria, body.licencia_vencimiento,
    body.tiempo_desplazamiento === '' || body.tiempo_desplazamiento === undefined ? null : Number(body.tiempo_desplazamiento),
    body.activo === undefined ? true : Boolean(body.activo),
  ];
}

const GUARDAR = 'SELECT fn_guardar_conductor($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) AS id';

// ---------- Novedades (van antes de "/:id" para que no se confundan) ----------
router.get('/novedades', responder('SELECT * FROM fn_listar_novedades($1)', (req) => [req.query.conductor || null]));
router.post('/novedades', responder('SELECT fn_crear_novedad($1, $2, $3, $4, $5) AS id',
  (req) => [req.body.conductor_id || null, req.body.tipo, req.body.fecha_inicio, req.body.fecha_fin, req.body.descripcion], true));
router.delete('/novedades/:id', responder('SELECT fn_eliminar_novedad($1) AS mensaje', (req) => [req.params.id], true));

// ---------- Conductores ----------
router.get('/', responder('SELECT * FROM fn_listar_conductores($1)', (req) => [req.query.buscar || '']));
router.post('/', responder(GUARDAR, (req) => [null, ...datosConductor(req.body)], true));
router.put('/:id', responder(GUARDAR, (req) => [req.params.id, ...datosConductor(req.body)], true));
router.delete('/:id', responder('SELECT fn_eliminar_conductor($1) AS mensaje', (req) => [req.params.id], true));

// ---------- Tiempos de desplazamiento a cada patio ----------
router.get('/:id/tiempos', responder('SELECT * FROM fn_listar_tiempos_conductor($1)', (req) => [req.params.id]));
router.put('/:id/tiempos', responder('SELECT fn_guardar_tiempo_conductor($1, $2, $3) AS mensaje',
  (req) => [req.params.id, req.body.aux_patio_id,
    req.body.minutos === '' || req.body.minutos === null || req.body.minutos === undefined ? null : Number(req.body.minutos)], true));

module.exports = router;
