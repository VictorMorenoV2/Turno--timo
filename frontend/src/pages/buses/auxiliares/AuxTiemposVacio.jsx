/**
 * Tablas auxiliares - Tiempos en vacío: una fila por cada pareja patio - trayecto.
 * Reutiliza la fila de 3 tiempos (mínimo, óptimo, máximo) del editor de cuadros.
 */
import { useEffect, useState } from 'react';
import { peticion } from '../../../api.js';
import FilaTresTiempos from '../FilaTresTiempos.jsx';

export default function AuxTiemposVacio() {
  const [filas, setFilas] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    peticion('GET', '/auxiliares/tiempos-vacio').then(setFilas).catch((err) => setError(err.message));
  }, []);

  function guardar(fila, minimo, optimo, maximo) {
    return peticion('PUT', '/auxiliares/tiempos-vacio', {
      aux_patio_id: fila.aux_patio_id,
      aux_trayecto_id: fila.aux_trayecto_id,
      tiempo_minimo: minimo,
      tiempo_optimo: optimo,
      tiempo_maximo: maximo,
    });
  }

  return (
    <div>
      <h3>Tiempos en vacío (minutos)</h3>
      <p className="texto-suave">Lo que tarda un bus desde cada patio hasta el inicio de cada trayecto, sin pasajeros.</p>
      {error && <p className="mensaje-error">{error}</p>}

      {filas.length === 0 ? (
        <p className="aviso">Primero registre al menos un patio y un trayecto auxiliar.</p>
      ) : (
        <table>
          <thead>
            <tr><th>Patio</th><th>Trayecto</th><th>Mínimo</th><th>Óptimo</th><th>Máximo</th><th></th></tr>
          </thead>
          <tbody>
            {filas.map((fila) => (
              <FilaTresTiempos
                key={fila.aux_patio_id + '-' + fila.aux_trayecto_id}
                columnas={<><td>{fila.patio}</td><td>{fila.trayecto}</td></>}
                valores={{ minimo: fila.tiempo_minimo, optimo: fila.tiempo_optimo, maximo: fila.tiempo_maximo }}
                alGuardar={(min, opt, max) => guardar(fila, min, opt, max)}
              />
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
