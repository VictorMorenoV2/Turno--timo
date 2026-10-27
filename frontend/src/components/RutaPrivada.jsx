/**
 * Protege una pantalla: si no hay sesión iniciada, envía al login.
 */
import { Navigate } from 'react-router-dom';

export default function RutaPrivada({ children }) {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" />;
  }
  return children;
}
