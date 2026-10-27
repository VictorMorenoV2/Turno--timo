/**
 * Funciones para hablar con el backend.
 * Todas las peticiones llevan el token de sesión guardado en localStorage.
 */

export function obtenerUsuario() {
  const usuario = localStorage.getItem('usuario');
  return usuario ? JSON.parse(usuario) : null;
}

export function guardarSesion(token, usuario) {
  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(usuario));
}

export function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
}

/**
 * Hace una petición a la API.
 * Ejemplo:  const cuadros = await peticion('GET', '/cuadros');
 *           await peticion('POST', '/patios', { nombre: 'Patio Norte', ... });
 */
export async function peticion(metodo, ruta, datos) {
  const respuesta = await fetch('/api' + ruta, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + (localStorage.getItem('token') || ''),
    },
    body: datos ? JSON.stringify(datos) : undefined,
  });

  const resultado = await respuesta.json().catch(() => ({}));

  // Si la sesión venció, se envía al usuario de nuevo al login
  if (respuesta.status === 401 && ruta !== '/auth/login') {
    cerrarSesion();
    window.location.href = '/login';
  }

  if (!respuesta.ok) {
    throw new Error(resultado.mensaje || 'Ocurrió un error');
  }
  return resultado;
}
