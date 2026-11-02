/**
 * Pantalla de inicio de sesión.
 *
 * El recuadro tiene dos columnas:
 *  - Izquierda: título del sistema y banner.
 *  - Derecha:   formulario de LOGIN y tres botones (Ingresar, Registrarse, ¿Olvidó su contraseña?).
 *
 * El usuario y la contraseña se validan en PostgreSQL (fn_login) contra la tabla "usuarios".
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, KeyRound, LogIn, UserPlus } from 'lucide-react';
import { guardarSesion, peticion } from '../api.js';
import banner from '../assets/banner-login.svg';
import VentanaRegistro from './login/VentanaRegistro.jsx';
import VentanaOlvido from './login/VentanaOlvido.jsx';

export default function Login() {
  const navegar = useNavigate();
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState(''); // mensaje verde, por ejemplo después de registrarse
  const [cargando, setCargando] = useState(false);

  // Qué ventana emergente está abierta: '' (ninguna), 'registro' u 'olvido'
  const [ventana, setVentana] = useState('');

  async function ingresar(evento) {
    evento.preventDefault();
    setError('');
    setAviso('');
    setCargando(true);

    try {
      const respuesta = await peticion('POST', '/auth/login', { usuario, contrasena });
      guardarSesion(respuesta.token, respuesta.usuario, respuesta.permisos);
      navegar('/');
    } catch (err) {
      setError(err.message);
      setCargando(false);
    }
  }

  // Cuando el registro termina bien: se cierra la ventana y se deja listo el usuario para ingresar
  function alRegistrarse(nombreUsuario) {
    setVentana('');
    setUsuario(nombreUsuario);
    setContrasena('');
    setError('');
    setAviso('Registro exitoso. Ya puede ingresar con su usuario y contraseña.');
  }

  function alRestablecer(nombreUsuario) {
    setVentana('');
    setUsuario(nombreUsuario);
    setContrasena('');
    setError('');
    setAviso('Contraseña actualizada. Ingrese con su nueva contraseña.');
  }

  return (
    <div className="pantalla-login">
      <div className="caja-login">
        {/* Columna izquierda: título y banner */}
        <div className="login-presentacion">
          <span className="logo-login"><Bus size={26} /></span>
          <h1>Turno Óptimo</h1>
          <p className="texto-suave">Sistema de control de flota terrestre</p>
          <img src={banner} alt="Rutas, paradas y buses" className="login-banner" />
        </div>

        {/* Columna derecha: LOGIN */}
        <form className="login-formulario" onSubmit={ingresar}>
          <h2>Iniciar sesión</h2>

          <label htmlFor="usuario">Usuario</label>
          <input
            id="usuario"
            type="text"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            autoComplete="username"
            autoFocus
            required
          />

          <label htmlFor="contrasena">Contraseña</label>
          <input
            id="contrasena"
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            autoComplete="current-password"
            required
          />

          {error && <p className="mensaje-error">{error}</p>}
          {aviso && <p className="mensaje-ok">{aviso}</p>}

          <div className="login-botones">
            <button type="submit" disabled={cargando}>
              <LogIn size={16} /> {cargando ? 'Ingresando...' : 'Ingresar'}
            </button>
            <button type="button" className="boton-secundario" onClick={() => setVentana('registro')}>
              <UserPlus size={16} /> Registrarse
            </button>
            <button type="button" className="boton-enlace" onClick={() => setVentana('olvido')}>
              <KeyRound size={15} /> ¿Olvidó su contraseña?
            </button>
          </div>
        </form>
      </div>

      {ventana === 'registro' && (
        <VentanaRegistro alCerrar={() => setVentana('')} alRegistrarse={alRegistrarse} />
      )}
      {ventana === 'olvido' && (
        <VentanaOlvido alCerrar={() => setVentana('')} alRestablecer={alRestablecer} />
      )}
    </div>
  );
}
