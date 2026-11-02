/**
 * Revisa en PostgreSQL que el usuario que hace la petición tenga
 * AL MENOS UNO de los permisos indicados. Si no, responde 403.
 *
 * Se consulta la base de datos en cada petición, así que si el administrador
 * cambia los permisos de un rol, el cambio aplica de inmediato.
 *
 * Uso:  router.get('/', requierePermiso('USUARIOS_LISTADO'), ...)
 *       app.use('/api/cuadros', verificarSesion, requierePermiso('MOD_BUSES'), ...)
 */
const db = require('../db');

function requierePermiso(...permisos) {
  return async (req, res, next) => {
    try {
      for (const permiso of permisos) {
        const resultado = await db.query('SELECT fn_usuario_tiene_permiso($1, $2) AS tiene', [req.usuario.id, permiso]);
        if (resultado.rows[0].tiene) {
          return next();
        }
      }
      return res.status(403).json({ mensaje: 'No tiene permiso para realizar esta acción' });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = requierePermiso;
