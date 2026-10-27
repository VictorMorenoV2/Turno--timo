/**
 * Paso 4: tiempos del cuadro (en minutos), siempre con mínimo, óptimo y máximo.
 *   a) Tiempo de recorrido de cada trayecto.
 *   b) Tiempo en vacío: lo que tarda un bus desde cada patio hasta el inicio
 *      de cada trayecto, sin pasajeros.
 */
import { useEffect, useState } from 'react';
import { peticion } from '../../api.js';
import FilaTresTiempos from './FilaTresTiempos.jsx';

export default function PasoTiempos({ cuadroId }) {
  const [trayectos, setTrayectos] = useState([]);
  const [tiemposVacio, setTiemposVacio] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargar() {
      try {
        setTrayectos(await peticion('GET', '/cuadros/' + cuadroId + '/trayectos'));
        setTiemposVacio(await peticion('GET', '/cuadros/' + cuadroId + '/tiempos-vacio'));
      } catch (err) {
        setError(err.message);
      }
    }
    cargar();
  }, [cuadroId]);

  function guardarTiempoTrayecto(trayectoId, minimo, optimo, maximo) {
    return peticion('PUT', '/trayectos/' + trayectoId + '/tiempos', {
      tiempo_minimo: minimo,
      tiempo_optimo: optimo,
      tiempo_maximo: maximo,
    });
  }

  function guardarTiempoVacio(patioId, trayectoId, minimo, optimo, maximo) {
    return peticion('PUT', '/tiempos-vacio', {
      patio_id: patioId,
      trayecto_id: trayectoId,
      tiempo_minimo: minimo,
      tiempo_optimo: optimo,
      tiempo_maximo: maximo,
    });
  }

  return (
    <div>
      <h3>Paso 4 · Tiempos (en minutos)</h3>
      <p className="texto-suave">
        Para cada tiempo se definen 3 valores: <strong>mínimo</strong>, <strong>óptimo</strong> y{' '}
        <strong>máximo</strong>. Debe cumplirse mínimo ≤ óptimo ≤ máximo.
      </p>

      {error && <p className="mensaje-error">{error}</p>}

      <h4>a) Tiempo de recorrido por trayecto</h4>
      {trayectos.length === 0 ? (
        <p className="aviso">Primero registre los trayectos en el paso 3.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Trayecto</th>
              <th>Distancia (km)</th>
              <th>Mínimo</th>
              <th>Óptimo</th>
              <th>Máximo</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {trayectos.map((t) => (
              <FilaTresTiempos
                key={t.id}
                columnas={<><td>{t.nombre}</td><td className="dato">{t.distancia_km}</td></>}
                valores={{ minimo: t.tiempo_minimo, optimo: t.tiempo_optimo, maximo: t.tiempo_maximo }}
                alGuardar={(min, opt, max) => guardarTiempoTrayecto(t.id, min, opt, max)}
              />
            ))}
          </tbody>
        </table>
      )}

      <h4>b) Tiempo en vacío (del patio al inicio del trayecto)</h4>
      {tiemposVacio.length === 0 ? (
        <p className="aviso">Para ver esta tabla debe tener al menos un patio (paso 2) y un trayecto (paso 3).</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Patio</th>
              <th>Trayecto</th>
              <th>Mínimo</th>
              <th>Óptimo</th>
              <th>Máximo</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {tiemposVacio.map((v) => (
              <FilaTresTiempos
                key={v.patio_id + '-' + v.trayecto_id}
                columnas={<><td>{v.patio}</td><td>{v.trayecto}</td></>}
                valores={{ minimo: v.tiempo_minimo, optimo: v.tiempo_optimo, maximo: v.tiempo_maximo }}
                alGuardar={(min, opt, max) => guardarTiempoVacio(v.patio_id, v.trayecto_id, min, opt, max)}
              />
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
