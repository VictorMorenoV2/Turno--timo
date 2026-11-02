/**
 * Módulo Administración de Usuarios.
 * Tiene 3 submódulos (pestañas). Cada pestaña aparece solo si el rol tiene el permiso:
 *   1. Mi información          -> USUARIOS_MI_INFO
 *   2. Listado de usuarios     -> USUARIOS_LISTADO
 *   3. Roles y permisos        -> USUARIOS_LISTADO (solo ver) o ROLES_PERMISOS (editar)
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IdCard, ShieldCheck, Users } from 'lucide-react';
import Encabezado from '../../components/Encabezado.jsx';
import { tienePermiso } from '../../api.js';
import MiInformacion from './MiInformacion.jsx';
import ListadoUsuarios from './ListadoUsuarios.jsx';
import RolesPermisos from './RolesPermisos.jsx';

export default function ModuloUsuarios() {
  // Pestañas que puede ver este usuario
  const pestanas = [];
  if (tienePermiso('USUARIOS_MI_INFO')) {
    pestanas.push({ id: 'mi-info', titulo: 'Mi información', icono: IdCard });
  }
  if (tienePermiso('USUARIOS_LISTADO')) {
    pestanas.push({ id: 'listado', titulo: 'Listado de usuarios', icono: Users });
  }
  if (tienePermiso('USUARIOS_LISTADO', 'ROLES_PERMISOS')) {
    pestanas.push({ id: 'roles', titulo: 'Roles y permisos', icono: ShieldCheck });
  }

  const [pestanaActual, setPestanaActual] = useState(pestanas.length > 0 ? pestanas[0].id : '');

  return (
    <div>
      <Encabezado />
      <main className="contenedor contenedor-ancho">
        <Link to="/" className="enlace-volver">← Volver al menú</Link>
        <p className="etiqueta-seccion">Módulo 1</p>
        <h2>Administración de Usuarios</h2>

        <div className="pestanas">
          {pestanas.map((pestana) => {
            const Icono = pestana.icono;
            return (
              <button
                key={pestana.id}
                className={'paso' + (pestanaActual === pestana.id ? ' paso-activo' : '')}
                onClick={() => setPestanaActual(pestana.id)}
              >
                <Icono size={16} /> {pestana.titulo}
              </button>
            );
          })}
        </div>

        <div className="panel">
          {pestanaActual === 'mi-info' && <MiInformacion />}
          {pestanaActual === 'listado' && <ListadoUsuarios />}
          {pestanaActual === 'roles' && <RolesPermisos />}
        </div>
      </main>
    </div>
  );
}
