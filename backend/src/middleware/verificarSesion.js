/**
 * Revisa que la petición traiga un token válido en el encabezado:
 *     Authorization: Bearer <token>
 * Si es válido, guarda los datos del usuario en req.usuario.
 */
const jwt = require('jsonwebtoken');

function verificarSesion(req, res, next) {
  const encabezado = req.headers.authorization || '';
  const token = encabezado.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ mensaje: 'Debe iniciar sesión' });
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'La sesión venció, inicie sesión de nuevo' });
  }
}

module.exports = verificarSesion;
