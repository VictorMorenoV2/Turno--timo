/**
 * Ventana emergente para que un usuario nuevo se registre.
 * Los datos se guardan en PostgreSQL con la función fn_registrar_usuario,
 * que también valida todo (correo, celular, mayoría de edad, datos repetidos...).
 * El usuario queda con perfil "Usuario" y puede ingresar al sistema.
 */
import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import Ventana from '../../components/Ventana.jsx';
import { peticion } from '../../api.js';

const formularioVacio = {
  nombres: '',
  apellidos: '',
  tipo_documento: 'CC',
  numero_documento: '',
  fecha_nacimiento: '',
  correo: '',
  celular: '',
  usuario: '',
  contrasena: '',
  confirmar: '',
};

export default function VentanaRegistro({ alCerrar, alRegistrarse }) {
  const [datos, setDatos] = useState(formularioVacio);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Actualiza un solo campo del formulario
  function cambiar(campo, valor) {
    setDatos({ ...datos, [campo]: valor });
  }

  async function guardar(evento) {
    evento.preventDefault();
    setError('');

    // Esta validación se hace aquí porque "confirmar" no se envía a la base de datos
    if (datos.contrasena !== datos.confirmar) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setGuardando(true);
    try {
      const { confirmar, ...datosRegistro } = datos;
      await peticion('POST', '/auth/registro', datosRegistro);
      alRegistrarse(datos.usuario.trim());
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  }

  return (
    <Ventana titulo="Registro de usuario" icono={UserPlus} ancho={620} alCerrar={alCerrar}>
      <form onSubmit={guardar}>
        <p className="texto-suave">Complete sus datos. Los campos marcados con * son obligatorios.</p>

        <h4 className="ventana-seccion">Datos personales</h4>
        <div className="rejilla-campos">
          <div>
            <label htmlFor="reg-nombres">Nombres *</label>
            <input id="reg-nombres" type="text" value={datos.nombres} onChange={(e) => cambiar('nombres', e.target.value)} required autoFocus />
          </div>
          <div>
            <label htmlFor="reg-apellidos">Apellidos *</label>
            <input id="reg-apellidos" type="text" value={datos.apellidos} onChange={(e) => cambiar('apellidos', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="reg-tipo">Tipo de documento *</label>
            <select id="reg-tipo" value={datos.tipo_documento} onChange={(e) => cambiar('tipo_documento', e.target.value)}>
              <option value="CC">Cédula de ciudadanía</option>
              <option value="CE">Cédula de extranjería</option>
              <option value="PP">Pasaporte</option>
            </select>
          </div>
          <div>
            <label htmlFor="reg-documento">Número de documento *</label>
            <input id="reg-documento" type="text" value={datos.numero_documento} onChange={(e) => cambiar('numero_documento', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="reg-fecha">Fecha de nacimiento *</label>
            <input id="reg-fecha" type="date" value={datos.fecha_nacimiento} onChange={(e) => cambiar('fecha_nacimiento', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="reg-celular">Celular *</label>
            <input id="reg-celular" type="tel" placeholder="3001234567" maxLength={10} value={datos.celular} onChange={(e) => cambiar('celular', e.target.value)} required />
          </div>
          <div className="campo-completo">
            <label htmlFor="reg-correo">Correo electrónico *</label>
            <input id="reg-correo" type="email" placeholder="nombre@correo.com" value={datos.correo} onChange={(e) => cambiar('correo', e.target.value)} required />
          </div>
        </div>

        <h4 className="ventana-seccion">Datos de acceso</h4>
        <div className="rejilla-campos">
          <div className="campo-completo">
            <label htmlFor="reg-usuario">Nombre de usuario *</label>
            <input id="reg-usuario" type="text" autoComplete="username" value={datos.usuario} onChange={(e) => cambiar('usuario', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="reg-contrasena">Contraseña *</label>
            <input id="reg-contrasena" type="password" autoComplete="new-password" value={datos.contrasena} onChange={(e) => cambiar('contrasena', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="reg-confirmar">Confirmar contraseña *</label>
            <input id="reg-confirmar" type="password" autoComplete="new-password" value={datos.confirmar} onChange={(e) => cambiar('confirmar', e.target.value)} required />
          </div>
        </div>
        <p className="ayuda">Mínimo 8 caracteres, con letras y números.</p>

        {error && <p className="mensaje-error">{error}</p>}

        <div className="ventana-botones">
          <button type="button" className="boton-secundario" onClick={alCerrar}>Cancelar</button>
          <button type="submit" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar registro'}</button>
        </div>
      </form>
    </Ventana>
  );
}
