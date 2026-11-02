/**
 * Funciones para hablar con el backend.
 * Todas las peticiones llevan el token de sesión guardado en localStorage.
 */

export function obtenerUsuario() {
  const usuario = localStorage.getItem('usuario');
  return usuario ? JSON.parse(usuario) : null;
}

export function guardarSesion(token, usuario, permisos) {
  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(usuario));
  guardarPermisos(permisos);
}

export function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  localStorage.removeItem('permisos');
}

/* ---------- Permisos del usuario ----------
   Son códigos como 'MOD_BUSES' o 'USUARIOS_LISTADO' que vienen de PostgreSQL.
   En pantalla solo sirven para mostrar u ocultar opciones; la seguridad
   real la hace el backend, que revisa el permiso en cada petición. */

export function guardarPermisos(permisos) {
  localStorage.setItem('permisos', JSON.stringify(permisos || []));
}

export function obtenerPermisos() {
  const permisos = localStorage.getItem('permisos');
  return permisos ? JSON.parse(permisos) : [];
}

// true si el usuario tiene AL MENOS UNO de los permisos indicados
export function tienePermiso(...codigos) {
  const permisos = obtenerPermisos();
  return codigos.some((codigo) => permisos.includes(codigo));
}

// Vuelve a consultar los permisos en la base de datos (por si el administrador los cambió)
export async function actualizarPermisos() {
  const permisos = await peticion('GET', '/usuarios/mis-permisos');
  guardarPermisos(permisos);
  return permisos;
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
