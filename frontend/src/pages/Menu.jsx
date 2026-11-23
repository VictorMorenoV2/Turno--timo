/**
 * Menú principal: las 4 tarjetas de los módulos del sistema.
 * Cada tarjeta se habilita solo si el rol del usuario tiene el permiso del módulo.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bus, Lock, MapPin, UserCog, Users } from 'lucide-react';
import Encabezado from '../components/Encabezado.jsx';
import { actualizarPermisos, obtenerUsuario, tienePermiso } from '../api.js';

const modulos = [
  {
    numero: 1,
    titulo: 'Administración de Usuarios',
    descripcion: 'Mi información, listado de usuarios y permisos de cada rol.',
    ruta: '/usuarios',
    icono: UserCog,
    permisos: ['USUARIOS_MI_INFO', 'USUARIOS_LISTADO', 'ROLES_PERMISOS'],
    disponible: true,
  },
  {
    numero: 2,
    titulo: 'Programación de Buses',
    descripcion: 'Crear cuadros: patios, trayectos, tiempos y frecuencias.',
    ruta: '/buses',
    icono: Bus,
    permisos: ['MOD_BUSES'],
    disponible: true,
  },
  {
    numero: 3,
    titulo: 'Programación de Conductores',
    descripcion: 'Conjuntos de conductores y asignación de turnos a los buses de cada cuadro.',
    ruta: '/conductores',
    icono: Users,
    permisos: ['MOD_CONDUCTORES'],
    disponible: true,
  },
  {
    numero: 4,
    titulo: 'Mini FMS',
    descripcion: 'Mapa sinóptico y Gantt de la operación de buses y conductores.',
    ruta: '/fms',
    icono: MapPin,
    permisos: ['MOD_FMS'],
    disponible: true,
  },
];

export default function Menu() {
  const usuario = obtenerUsuario();
  // Se usa solo para volver a dibujar las tarjetas cuando llegan los permisos actualizados
  const [, setPermisos] = useState([]);

  // Al abrir el menú se consultan de nuevo los permisos en la base de datos
  useEffect(() => {
    actualizarPermisos().then(setPermisos).catch(() => {});
  }, []);

  return (
    <div>
      <Encabezado />
      <main className="contenedor">
        <p className="etiqueta-seccion">Menú principal</p>
        <h2>Bienvenido, {usuario ? usuario.nombre_completo : ''}</h2>
        <p className="texto-suave">Seleccione el módulo al que desea ingresar.</p>

        <div className="rejilla-modulos">
          {modulos.map((modulo) => {
            const Icono = modulo.icono;
            const permitido = tienePermiso(...modulo.permisos);

            // Sin permiso: la tarjeta se ve pero no se puede abrir
            if (!permitido) {
              return (
                <div key={modulo.numero} className="tarjeta-modulo tarjeta-bloqueada" title="Su rol no tiene acceso a este módulo">
                  <span className="icono-modulo"><Icono size={22} /></span>
                  <h3>{modulo.numero}. {modulo.titulo}</h3>
                  <p>{modulo.descripcion}</p>
                  <span className="etiqueta"><Lock size={11} /> Sin acceso</span>
                </div>
              );
            }

            return (
              <Link key={modulo.numero} to={modulo.ruta} className="tarjeta-modulo">
                <span className="icono-modulo"><Icono size={22} /></span>
                <h3>{modulo.numero}. {modulo.titulo}</h3>
                <p>{modulo.descripcion}</p>
                {!modulo.disponible && <span className="etiqueta">#</span>}
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
