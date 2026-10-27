/**
 * Ventana emergente "¿Olvidó su contraseña?".
 * El usuario confirma quién es con su usuario, correo y número de documento,
 * y escribe una contraseña nueva. PostgreSQL (fn_restablecer_contrasena) revisa
 * que los tres datos coincidan antes de cambiarla.
 */
import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import Ventana from '../../components/Ventana.jsx';
import { peticion } from '../../api.js';

export default function VentanaOlvido({ alCerrar, alRestablecer }) {
  const [usuario, setUsuario] = useState('');
  const [correo, setCorreo] = useState('');
  const [documento, setDocumento] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  async function guardar(evento) {
    evento.preventDefault();
    setError('');

    if (nueva !== confirmar) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setGuardando(true);
    try {
      await peticion('POST', '/auth/restablecer', {
        usuario,
        correo,
        numero_documento: documento,
        nueva_contrasena: nueva,
      });
      alRestablecer(usuario.trim());
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  }

  return (
    <Ventana titulo="Restablecer contraseña" icono={KeyRound} alCerrar={alCerrar}>
      <form onSubmit={guardar}>
        <p className="texto-suave">Para confirmar su identidad escriba los datos con los que se registró.</p>

        <label htmlFor="olv-usuario">Usuario</label>
        <input id="olv-usuario" type="text" value={usuario} onChange={(e) => setUsuario(e.target.value)} required autoFocus />

        <label htmlFor="olv-correo">Correo electrónico</label>
        <input id="olv-correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />

        <label htmlFor="olv-documento">Número de documento</label>
        <input id="olv-documento" type="text" value={documento} onChange={(e) => setDocumento(e.target.value)} required />

        <div className="rejilla-campos">
          <div>
            <label htmlFor="olv-nueva">Nueva contraseña</label>
            <input id="olv-nueva" type="password" autoComplete="new-password" value={nueva} onChange={(e) => setNueva(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="olv-confirmar">Confirmar contraseña</label>
            <input id="olv-confirmar" type="password" autoComplete="new-password" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} required />
          </div>
        </div>
        <p className="ayuda">Mínimo 8 caracteres, con letras y números.</p>

        {error && <p className="mensaje-error">{error}</p>}

        <div className="ventana-botones">
          <button type="button" className="boton-secundario" onClick={alCerrar}>Cancelar</button>
          <button type="submit" disabled={guardando}>{guardando ? 'Guardando...' : 'Cambiar contraseña'}</button>
        </div>
      </form>
    </Ventana>
  );
}
