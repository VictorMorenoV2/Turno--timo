/**
 * Programación de conductores.
 * Los datos y las reglas están en PostgreSQL; el reparto de tramos lo calcula services/programadorConductores.js.
 *
 * GET    /cuadros               cuadros bloqueados que se pueden programar      fn_listar_cuadros_para_conductores
 * GET    /                      programaciones                                  fn_listar_programaciones
 * POST   /                      { cuadro_id, fecha_operacion }                  fn_crear_programacion
 * GET    /:id                   programación + solución de buses del cuadro      fn_obtener_programacion / fn_obtener_solucion
 * PUT    /:id                   { fecha_operacion, parametros }                 fn_actualizar_programacion
 * DELETE /:id                                                                    fn_eliminar_programacion
 * GET    /:id/conjuntos         conjuntos de conductores en la fecha            fn_conjuntos_conductores / fn_resumen_conjuntos
 * PUT    /:id/seleccion         { conductores: [ids] }  (conjunto S)            fn_guardar_seleccion
 * GET    /:id/estimacion        cuántos conductores se necesitan (guía)
 * POST   /:id/programar         calcula y guarda el reparto                     fn_guardar_resultado_programacion
 * PUT    /:id/confirmar         revisa las reglas y bloquea                     fn_confirmar_programacion
 */
const express = require('express');
const db = require('../db');
const { programar, estimar } = require('../services/programadorConductores');

const router = express.Router();

// Trae la programación y la solución de buses de su cuadro
async function cargarProgramacion(id) {
  const programacion = (await db.query('SELECT * FROM fn_obtener_programacion($1)', [id])).rows[0];
  const solucion = (await db.query('SELECT * FROM fn_obtener_solucion($1)', [programacion.solucion_id])).rows[0];
  return { programacion, solucion };
}

// La fecha llega de PostgreSQL como objeto Date; para las funciones se envía como "AAAA-MM-DD"
function textoFecha(fecha) {
  const f = new Date(fecha);
  return f.getFullYear() + '-' + String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0');
}

router.get('/cuadros', async (req, res, next) => {
  try {
    res.json((await db.query('SELECT * FROM fn_listar_cuadros_para_conductores()')).rows);
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    res.json((await db.query('SELECT * FROM fn_listar_programaciones()')).rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT fn_crear_programacion($1, $2, $3) AS id', [
      req.body.cuadro_id, req.body.fecha_operacion, req.usuario.id,
    ]);
    res.status(201).json({ id: resultado.rows[0].id });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    res.json(await cargarProgramacion(req.params.id));
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT fn_actualizar_programacion($1, $2, $3) AS mensaje', [
      req.params.id, req.body.fecha_operacion, JSON.stringify(req.body.parametros || {}),
    ]);
    res.json({ mensaje: resultado.rows[0].mensaje });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT fn_eliminar_programacion($1) AS mensaje', [req.params.id]);
    res.json({ mensaje: resultado.rows[0].mensaje });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/conjuntos', async (req, res, next) => {
  try {
    const { programacion } = await cargarProgramacion(req.params.id);
    const fecha = textoFecha(programacion.fecha_operacion);
    const conductores = await db.query('SELECT * FROM fn_conjuntos_conductores($1, $2)', [fecha, req.params.id]);
    const resumen = await db.query('SELECT * FROM fn_resumen_conjuntos($1, $2)', [fecha, req.params.id]);
    res.json({ conductores: conductores.rows, resumen: resumen.rows });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/seleccion', async (req, res, next) => {
  try {
    const ids = Array.isArray(req.body.conductores) ? req.body.conductores.map(Number) : [];
    const resultado = await db.query('SELECT fn_guardar_seleccion($1, $2) AS mensaje', [req.params.id, ids]);
    res.json({ mensaje: resultado.rows[0].mensaje });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/estimacion', async (req, res, next) => {
  try {
    const { programacion, solucion } = await cargarProgramacion(req.params.id);
    res.json(estimar(solucion.detalle.buses, programacion.parametros));
  } catch (error) {
    next(error);
  }
});

router.post('/:id/programar', async (req, res, next) => {
  try {
    const { programacion, solucion } = await cargarProgramacion(req.params.id);

    // Conductores seleccionados con sus minutos a cada patio del cuadro
    const filas = (await db.query('SELECT * FROM fn_datos_conductores_programacion($1)', [req.params.id])).rows;
    if (filas.length === 0) {
      return res.status(400).json({ mensaje: 'Primero seleccione los conductores (paso 2)' });
    }
    const conductores = [];
    for (const fila of filas) {
      let conductor = conductores.find((c) => c.id === fila.conductor_id);
      if (!conductor) {
        conductor = { id: fila.conductor_id, nombre: fila.nombre, tiempos: {} };
        conductores.push(conductor);
      }
      conductor.tiempos[fila.patio] = fila.minutos;
    }

    const resultado = programar({ buses: solucion.detalle.buses, conductores }, programacion.parametros);

    await db.query('SELECT fn_guardar_resultado_programacion($1, $2, $3, $4)', [
      req.params.id,
      JSON.stringify(resultado.resumen),
      JSON.stringify(resultado.detalle),
      JSON.stringify(resultado.asignaciones),
    ]);
    res.json({ mensaje: 'Programación calculada', resumen: resultado.resumen });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/confirmar', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT fn_confirmar_programacion($1, $2) AS mensaje', [req.params.id, req.usuario.id]);
    res.json({ mensaje: resultado.rows[0].mensaje });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
