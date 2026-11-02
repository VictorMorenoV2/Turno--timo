/**
 * Programación de Buses - Tablas auxiliares.
 * Catálogos maestros (patios, trayectos, tiempos en vacío y frecuencias)
 * que cualquier cuadro puede importar en lugar de crearlos desde cero.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Route, Timer, Warehouse } from 'lucide-react';
import Encabezado from '../../../components/Encabezado.jsx';
import AuxPatios from './AuxPatios.jsx';
import AuxTrayectos from './AuxTrayectos.jsx';
import AuxTiemposVacio from './AuxTiemposVacio.jsx';
import AuxFrecuencias from './AuxFrecuencias.jsx';

const pestanas = [
  { id: 'patios', titulo: 'Patios', icono: Warehouse },
  { id: 'trayectos', titulo: 'Trayectos', icono: Route },
  { id: 'vacio', titulo: 'Tiempos en vacío', icono: Timer },
  { id: 'frecuencias', titulo: 'Frecuencias', icono: Clock },
];

export default function TablasAuxiliares() {
  const [pestanaActual, setPestanaActual] = useState('patios');

  return (
    <div>
      <Encabezado />
      <main className="contenedor contenedor-ancho">
        <Link to="/buses" className="enlace-volver">← Volver a la lista de cuadros</Link>
        <p className="etiqueta-seccion">Programación de Buses</p>
        <h2>Tablas auxiliares</h2>
        <p className="texto-suave">
          Información maestra que los cuadros pueden importar. Al importarla se copia al cuadro,
          así que editarla dentro de un cuadro no cambia estas tablas.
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
          {pestanaActual === 'patios' && <AuxPatios />}
          {pestanaActual === 'trayectos' && <AuxTrayectos />}
          {pestanaActual === 'vacio' && <AuxTiemposVacio />}
          {pestanaActual === 'frecuencias' && <AuxFrecuencias />}
        </div>
      </main>
    </div>
  );
}
