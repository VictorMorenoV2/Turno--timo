/**
 * Submódulo 3: Roles y permisos.
 * A la izquierda la lista de roles; a la derecha los permisos del rol seleccionado.
 * Solo quien tiene el permiso ROLES_PERMISOS puede marcar/desmarcar y guardar
 * (fn_guardar_permisos_rol). Los demás lo ven en modo consulta.
 */
import { useEffect, useState } from 'react';
import { Save, ShieldCheck } from 'lucide-react';
import { actualizarPermisos, peticion, tienePermiso } from '../../api.js';

export default function RolesPermisos() {
  const puedeEditar = tienePermiso('ROLES_PERMISOS');

  const [roles, setRoles] = useState([]);
  const [permisos, setPermisos] = useState([]);       // catálogo de permisos
  const [asignados, setAsignados] = useState([]);     // filas { rol_id, permiso_id }
  const [rolActual, setRolActual] = useState(null);   // rol seleccionado
  const [marcados, setMarcados] = useState([]);       // ids de permisos marcados para el rol actual
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  async function cargar() {
    try {
      const listaRoles = await peticion('GET', '/usuarios/roles');
      const datos = await peticion('GET', '/usuarios/permisos');
      setRoles(listaRoles);
      setPermisos(datos.permisos);
      setAsignados(datos.asignados);
      return { listaRoles, asignados: datos.asignados };
    } catch (err) {
      setError(err.message);
      return null;
    }
  }

  useEffect(() => {
    cargar().then((datos) => {
      if (datos && datos.listaRoles.length > 0) {
        seleccionarRol(datos.listaRoles[0], datos.asignados);
      }
    });
  }, []);

  // Al elegir un rol, se marcan los permisos que tiene asignados
  function seleccionarRol(rol, filas = asignados) {
    setRolActual(rol);
    setMarcados(filas.filter((fila) => fila.rol_id === rol.id).map((fila) => fila.permiso_id));
    setAviso('');
    setError('');
  }

  function cambiarMarca(permisoId) {
    if (marcados.includes(permisoId)) {
      setMarcados(marcados.filter((id) => id !== permisoId));
    } else {
      setMarcados([...marcados, permisoId]);
    }
  }

  async function guardar() {
    setError('');
    setAviso('');
    try {
      await peticion('PUT', '/usuarios/roles/' + rolActual.id + '/permisos', { permisos: marcados });
      setAviso('Permisos del rol "' + rolActual.nombre + '" guardados');
      await cargar();
      // Por si el usuario cambió los permisos de su propio rol
      await actualizarPermisos();
    } catch (err) {
      setError(err.message);
    }
  }

  // Agrupar el catálogo de permisos por módulo, para mostrarlos ordenados
  const modulos = [];
  permisos.forEach((permiso) => {
    let grupo = modulos.find((m) => m.nombre === permiso.modulo);
    if (!grupo) {
      grupo = { nombre: permiso.modulo, permisos: [] };
      modulos.push(grupo);
    }
    grupo.permisos.push(permiso);
  });

  // Cantidad de permisos de cada rol (para la lista de la izquierda)
  function contarPermisos(rolId) {
    return asignados.filter((fila) => fila.rol_id === rolId).length;
  }

  return (
    <div>
      <h3>Roles y permisos</h3>
      <p className="texto-suave">
        {puedeEditar
          ? 'Seleccione un rol y marque los permisos que debe tener. Los cambios aplican de inmediato.'
          : 'Consulte los permisos de cada rol. Su rol no puede modificarlos.'}
      </p>

      {error && <p className="mensaje-error">{error}</p>}
      {aviso && <p className="mensaje-ok">{aviso}</p>}

      <div className="roles-layout">
        {/* Lista de roles */}
        <div className="roles-lista">
          {roles.map((rol) => (
            <button
              key={rol.id}
              type="button"
              className={'rol-item' + (rolActual && rolActual.id === rol.id ? ' rol-item-activo' : '')}
              onClick={() => seleccionarRol(rol)}
            >
              <strong>{rol.nombre}</strong>
              <span className="dato">{contarPermisos(rol.id)} permisos · {rol.total_usuarios} usuarios</span>
            </button>
          ))}
        </div>

        {/* Permisos del rol seleccionado */}
        {rolActual && (
          <div className="roles-detalle">
            <h4 className="titulo-rol"><ShieldCheck size={18} /> {rolActual.nombre}</h4>
            <p className="ayuda">{rolActual.descripcion}</p>

            {modulos.map((modulo) => (
              <div key={modulo.nombre} className="grupo-permisos">
                <h4 className="ventana-seccion">{modulo.nombre}</h4>
                {modulo.permisos.map((permiso) => (
                  <label key={permiso.id} className="casilla casilla-permiso">
                    <input
                      type="checkbox"
                      aria-label={permiso.nombre}
                      checked={marcados.includes(permiso.id)}
                      onChange={() => cambiarMarca(permiso.id)}
                      disabled={!puedeEditar}
                    />
                    <span>
                      <strong>{permiso.nombre}</strong>
                      <small>{permiso.descripcion}</small>
                    </span>
                  </label>
                ))}
              </div>
            ))}

            {puedeEditar && (
              <div className="ventana-botones">
                <button type="button" onClick={guardar}><Save size={16} /> Guardar permisos</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
