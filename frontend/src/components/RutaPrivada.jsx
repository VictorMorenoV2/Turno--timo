/**
 * Protege una pantalla:
 *  - Si no hay sesión iniciada, envía al login.
 *  - Si se indica "permisos" y el usuario no tiene ninguno de ellos, lo devuelve al menú.
 *
 * Ejemplo:  <RutaPrivada permisos={['MOD_BUSES']}><ListaCuadros /></RutaPrivada>
 */
import { Navigate } from 'react-router-dom';
import { tienePermiso } from '../api.js';

export default function RutaPrivada({ permisos, children }) {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" />;
  }
  if (permisos && !tienePermiso(...permisos)) {
    return <Navigate to="/" />;
  }
  return children;
}
