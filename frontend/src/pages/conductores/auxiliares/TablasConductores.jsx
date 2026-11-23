/**
 * Programación de Conductores - Tablas auxiliares.
 * Información de todos los conductores (el conjunto universo U), sus novedades
 * y el tiempo que tardan desde su casa hasta cada patio.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarX, IdCard, MapPinned } from 'lucide-react';
import Encabezado from '../../../components/Encabezado.jsx';
import AuxConductores from './AuxConductores.jsx';
import AuxNovedades from './AuxNovedades.jsx';
import AuxTiemposPatio from './AuxTiemposPatio.jsx';

const pestanas = [
  { id: 'conductores', titulo: 'Conductores', icono: IdCard },
  { id: 'novedades', titulo: 'Novedades', icono: CalendarX },
  { id: 'tiempos', titulo: 'Tiempos a patios', icono: MapPinned },
];

export default function TablasConductores() {
  const [pestanaActual, setPestanaActual] = useState('conductores');

  return (
    <div>
      <Encabezado />
      <main className="contenedor contenedor-ancho">
        <Link to="/conductores" className="enlace-volver">← Volver a Programación de Conductores</Link>
        <p className="etiqueta-seccion">Programación de Conductores</p>
        <h2>Tablas auxiliares de conductores</h2>
        <p className="texto-suave">
          Aquí se registra el universo de conductores. Las novedades (incapacidades, vacaciones, permisos y
          suspensiones) definen quién queda por fuera del conjunto de disponibles en cada fecha.
        </p>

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
          {pestanaActual === 'conductores' && <AuxConductores />}
          {pestanaActual === 'novedades' && <AuxNovedades />}
          {pestanaActual === 'tiempos' && <AuxTiemposPatio />}
        </div>
      </main>
    </div>
  );
}
