/**
 * Barra superior que se muestra en todas las pantallas (menos el login).
 * Al presionar "Cerrar sesión" se pide confirmación con una ventana emergente.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bus, LogOut } from 'lucide-react';
import { cerrarSesion, obtenerUsuario } from '../api.js';
import Ventana from './Ventana.jsx';

export default function Encabezado() {
  const navegar = useNavigate();
  const usuario = obtenerUsuario();
  const [confirmando, setConfirmando] = useState(false);

  function salir() {
    cerrarSesion();
    navegar('/login');
  }

  return (
    <header className="encabezado">
      <Link to="/" className="marca">
        <Bus size={22} /> Turno Óptimo
      </Link>
      <div className="encabezado-usuario">
        <span className="encabezado-nombre">
          {usuario ? usuario.nombre_completo : ''}
          {usuario && usuario.rol_nombre && <small>{usuario.rol_nombre}</small>}
        </span>
        <button className="boton-secundario" onClick={() => setConfirmando(true)}>
          <LogOut size={16} /> Cerrar sesión
        </button>
      </div>

      {confirmando && (
        <Ventana titulo="Cerrar sesión" icono={LogOut} ancho={400} alCerrar={() => setConfirmando(false)}>
          <p>¿Está seguro de que desea cerrar la sesión?</p>
          <p className="texto-suave">Tendrá que ingresar de nuevo su usuario y contraseña.</p>
          <div className="ventana-botones">
            <button type="button" className="boton-secundario" onClick={() => setConfirmando(false)} autoFocus>
              Cancelar
            </button>
            <button type="button" className="boton-peligro-lleno" onClick={salir}>
              Sí, cerrar sesión
            </button>
          </div>
        </Ventana>
      )}
    </header>
  );
}
