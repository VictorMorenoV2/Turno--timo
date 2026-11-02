/**
 * Submódulo 2: Listado de usuarios.
 * Tabla con todos los usuarios registrados y un buscador.
 * Si el rol tiene el permiso USUARIOS_EDITAR, se puede cambiar el rol y el estado
 * de cada usuario (fn_actualizar_usuario).
 */
import { useEffect, useState } from 'react';
import { UserCog } from 'lucide-react';
import Ventana from '../../components/Ventana.jsx';
import { obtenerUsuario, peticion, tienePermiso } from '../../api.js';

export default function ListadoUsuarios() {
  const usuarioActual = obtenerUsuario();
  const puedeEditar = tienePermiso('USUARIOS_EDITAR');

  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  // Usuario que se está editando en la ventana emergente (null = ventana cerrada)
  const [editando, setEditando] = useState(null);
  const [rolSeleccionado, setRolSeleccionado] = useState('');
  const [activo, setActivo] = useState(true);
  const [errorVentana, setErrorVentana] = useState('');

  async function cargarUsuarios() {
    try {
      const datos = await peticion('GET', '/usuarios?buscar=' + encodeURIComponent(buscar));
      setUsuarios(datos);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargarUsuarios();
    peticion('GET', '/usuarios/roles').then(setRoles).catch(() => {});
  }, []);

  function enviarBusqueda(evento) {
    evento.preventDefault();
    cargarUsuarios();
  }

  function abrirEdicion(usuario) {
    setEditando(usuario);
    setRolSeleccionado(usuario.rol_id || '');
    setActivo(usuario.activo);
    setErrorVentana('');
  }

  async function guardarCambios() {
    try {
      await peticion('PUT', '/usuarios/' + editando.id, {
        rol_id: rolSeleccionado ? Number(rolSeleccionado) : null,
        activo,
      });
      setAviso('Se actualizó el usuario ' + editando.nombre_usuario);
      setEditando(null);
      cargarUsuarios();
    } catch (err) {
      setErrorVentana(err.message);
    }
  }

  // Resumen para mostrar arriba de la tabla
  const totalActivos = usuarios.filter((u) => u.activo).length;
  const totalSinRol = usuarios.filter((u) => !u.rol_id).length;

  return (
    <div>
      <h3>Listado de usuarios</h3>
      <p className="texto-suave">
        {puedeEditar
          ? 'Consulte los usuarios del sistema y cambie su rol o su estado.'
          : 'Consulte los usuarios registrados en el sistema.'}
      </p>

      <div className="barra-acciones">
        <form className="buscador" onSubmit={enviarBusqueda}>
          <input
            type="text"
            placeholder="Buscar por nombre, usuario, correo o documento"
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
          />
          <button type="submit" className="boton-secundario">Buscar</button>
        </form>
        <div className="lista-chips">
          <span className="chip dato">{usuarios.length} usuarios</span>
          <span className="chip dato">{totalActivos} activos</span>
          {totalSinRol > 0 && <span className="chip chip-alerta dato">{totalSinRol} sin rol</span>}
        </div>
      </div>

      {error && <p className="mensaje-error">{error}</p>}
      {aviso && <p className="mensaje-ok">{aviso}</p>}

      <table>
        <thead>
          <tr>
            <th>Usuario</th>
            <th>Nombre</th>
            <th>Documento</th>
            <th>Contacto</th>
            <th>Rol</th>
            <th>Estado</th>
            {puedeEditar && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {usuarios.length === 0 && (
            <tr><td colSpan={puedeEditar ? 7 : 6} className="sin-datos">No hay usuarios para mostrar</td></tr>
          )}
          {usuarios.map((usuario) => {
            const esUstedMismo = usuarioActual && usuarioActual.id === usuario.id;
            return (
              <tr key={usuario.id}>
                <td className="dato">{usuario.nombre_usuario}</td>
                <td>{usuario.nombre_completo}</td>
                <td className="dato">
                  {usuario.numero_documento ? usuario.tipo_documento + ' ' + usuario.numero_documento : '—'}
                </td>
                <td className="celda-contacto">
                  {usuario.correo || '—'}
                  {usuario.celular && <small className="dato">{usuario.celular}</small>}
                </td>
                <td>
                  {usuario.rol_nombre
                    ? <span className="estado estado-terminado">{usuario.rol_nombre}</span>
                    : <span className="estado estado-sin-rol">Sin rol</span>}
                </td>
                <td>
                  <span className={'estado ' + (usuario.activo ? 'estado-activo' : 'estado-inactivo')}>
                    {usuario.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                {puedeEditar && (
                  <td className="acciones">
                    {esUstedMismo
                      ? <span className="texto-suave">Usted</span>
                      : <button className="boton-pequeno" onClick={() => abrirEdicion(usuario)}>Editar</button>}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>

      {editando && (
        <Ventana titulo={'Editar usuario: ' + editando.nombre_usuario} icono={UserCog} alCerrar={() => setEditando(null)}>
          <p className="texto-suave">{editando.nombre_completo}</p>

          <label htmlFor="editar-rol">Rol</label>
          <select id="editar-rol" value={rolSeleccionado} onChange={(e) => setRolSeleccionado(e.target.value)}>
            <option value="">Sin rol (no puede ingresar al sistema)</option>
            {roles.map((rol) => (
              <option key={rol.id} value={rol.id}>{rol.nombre}</option>
            ))}
          </select>

          <label className="casilla">
            <input type="checkbox" aria-label="Usuario activo" checked={activo} onChange={(e) => setActivo(e.target.checked)} />
            Usuario activo (si se desactiva, no puede ingresar)
          </label>

          {errorVentana && <p className="mensaje-error">{errorVentana}</p>}

          <div className="ventana-botones">
            <button type="button" className="boton-secundario" onClick={() => setEditando(null)}>Cancelar</button>
            <button type="button" onClick={guardarCambios}>Guardar cambios</button>
          </div>
        </Ventana>
      )}
    </div>
  );
}
