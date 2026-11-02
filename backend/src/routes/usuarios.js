/**
 * Módulo Administración de Usuarios.
 * Cada ruta revisa el permiso necesario y llama a una función de PostgreSQL.
 *
 * GET  /api/usuarios/mis-permisos       (solo sesión)          fn_permisos_usuario
 * GET  /api/usuarios/mi-informacion     USUARIOS_MI_INFO       fn_mi_informacion
 * GET  /api/usuarios?buscar=texto       USUARIOS_LISTADO       fn_listar_usuarios
 * PUT  /api/usuarios/:id                USUARIOS_EDITAR        fn_actualizar_usuario
 * GET  /api/usuarios/roles              LISTADO o ROLES        fn_listar_roles
 * GET  /api/usuarios/permisos           LISTADO o ROLES        fn_listar_permisos + fn_listar_rol_permisos
 * PUT  /api/usuarios/roles/:id/permisos ROLES_PERMISOS         fn_guardar_permisos_rol
 */
const express = require('express');
const db = require('../db');
const requierePermiso = require('../middleware/requierePermiso');

const router = express.Router();

// Códigos de permiso del usuario que inició sesión (el frontend los usa para mostrar u ocultar opciones)
router.get('/mis-permisos', async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_permisos_usuario($1)', [req.usuario.id]);
    res.json(resultado.rows.map((fila) => fila.codigo));
  } catch (error) {
    next(error);
  }
});

// Submódulo 1: Mi información
router.get('/mi-informacion', requierePermiso('USUARIOS_MI_INFO'), async (req, res, next) => {
  try {
    const datos = await db.query('SELECT * FROM fn_mi_informacion($1)', [req.usuario.id]);
    const permisos = await db.query(
      `SELECT p.nombre, p.modulo
         FROM fn_permisos_usuario($1) f
         JOIN permisos p ON p.codigo = f.codigo
        ORDER BY p.orden`,
      [req.usuario.id],
    );
    res.json({ usuario: datos.rows[0], permisos: permisos.rows });
  } catch (error) {
    next(error);
  }
});

// Submódulo 3 (y lista desplegable del submódulo 2): roles
router.get('/roles', requierePermiso('USUARIOS_LISTADO', 'ROLES_PERMISOS'), async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_listar_roles()');
    res.json(resultado.rows);
  } catch (error) {
    next(error);
  }
});

// Submódulo 3: catálogo de permisos y qué permisos tiene cada rol
router.get('/permisos', requierePermiso('USUARIOS_LISTADO', 'ROLES_PERMISOS'), async (req, res, next) => {
  try {
    const permisos = await db.query('SELECT * FROM fn_listar_permisos()');
    const asignados = await db.query('SELECT * FROM fn_listar_rol_permisos()');
    res.json({ permisos: permisos.rows, asignados: asignados.rows });
  } catch (error) {
    next(error);
  }
});

// Submódulo 3: guardar los permisos de un rol. Recibe { permisos: [id, id, ...] }
router.put('/roles/:id/permisos', requierePermiso('ROLES_PERMISOS'), async (req, res, next) => {
  try {
    const permisos = Array.isArray(req.body.permisos) ? req.body.permisos : [];
    const resultado = await db.query('SELECT fn_guardar_permisos_rol($1, $2) AS mensaje', [req.params.id, permisos]);
    res.json({ mensaje: resultado.rows[0].mensaje });
  } catch (error) {
    next(error);
  }
});

// Submódulo 2: listado de usuarios
router.get('/', requierePermiso('USUARIOS_LISTADO'), async (req, res, next) => {
  try {
    const resultado = await db.query('SELECT * FROM fn_listar_usuarios($1)', [req.query.buscar || '']);
    res.json(resultado.rows);
  } catch (error) {
    next(error);
  }
});

// Submódulo 2: cambiar rol y estado. Recibe { rol_id, activo }
router.put('/:id', requierePermiso('USUARIOS_EDITAR'), async (req, res, next) => {
  try {
    const { rol_id, activo } = req.body;
    const resultado = await db.query('SELECT fn_actualizar_usuario($1, $2, $3, $4) AS mensaje', [
      req.usuario.id, req.params.id, rol_id || null, activo,
    ]);
    res.json({ mensaje: resultado.rows[0].mensaje });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
