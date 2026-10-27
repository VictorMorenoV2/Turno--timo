/**
 * Menú principal: las 4 tarjetas de los módulos del sistema.
 */
import { Link } from 'react-router-dom';
import { Bus, MapPin, UserCog, Users } from 'lucide-react';
import Encabezado from '../components/Encabezado.jsx';
import { obtenerUsuario } from '../api.js';

const modulos = [
  {
    numero: 1,
    titulo: 'Administración de Usuarios',
    descripcion: 'Crear y administrar los usuarios que ingresan al sistema.',
    ruta: '/usuarios',
    icono: UserCog,
    disponible: false,
  },
  {
    numero: 2,
    titulo: 'Programación de Buses',
    descripcion: 'Crear cuadros: patios, trayectos, tiempos y frecuencias.',
    ruta: '/buses',
    icono: Bus,
    disponible: true,
  },
  {
    numero: 3,
    titulo: 'Programación de Conductores',
    descripcion: 'Asignar conductores a los servicios programados.',
    ruta: '/conductores',
    icono: Users,
    disponible: false,
  },
  {
    numero: 4,
    titulo: 'Mini FMS',
    descripcion: 'Seguimiento de la flota en operación.',
    ruta: '/fms',
    icono: MapPin,
    disponible: false,
  },
];

export default function Menu() {
  const usuario = obtenerUsuario();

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
