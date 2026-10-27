/**
 * Fila de tabla con los 3 valores que se usan en toda la programación:
 * mínimo, óptimo y máximo (en minutos), y un botón para guardarla.
 *
 * Props:
 *  - columnas: celdas que se muestran antes de los 3 valores (ej: nombre del trayecto)
 *  - valores:  { minimo, optimo, maximo } guardados actualmente
 *  - alGuardar(minimo, optimo, maximo): función que guarda en la API
 */
import { useState } from 'react';

export default function FilaTresTiempos({ columnas, valores, alGuardar }) {
  const [minimo, setMinimo] = useState(valores.minimo ?? '');
  const [optimo, setOptimo] = useState(valores.optimo ?? '');
  const [maximo, setMaximo] = useState(valores.maximo ?? '');
  const [estado, setEstado] = useState(''); // mensaje corto: "Guardado" o el error

  async function guardar() {
    // Validación en pantalla antes de enviar a la API
    if (minimo === '' || optimo === '' || maximo === '') {
      setEstado('Complete los 3 valores');
      return;
    }
    if (Number(minimo) > Number(optimo) || Number(optimo) > Number(maximo)) {
      setEstado('Debe cumplirse mín ≤ ópt ≤ máx');
      return;
    }

    try {
      await alGuardar(Number(minimo), Number(optimo), Number(maximo));
      setEstado('Guardado ✓');
    } catch (err) {
      setEstado(err.message);
    }
  }

  const guardado = valores.minimo !== null && valores.minimo !== undefined;

  return (
    <tr>
      {columnas}
      <td><input className="input-tiempo" type="number" min="1" value={minimo} onChange={(e) => setMinimo(e.target.value)} /></td>
      <td><input className="input-tiempo" type="number" min="1" value={optimo} onChange={(e) => setOptimo(e.target.value)} /></td>
      <td><input className="input-tiempo" type="number" min="1" value={maximo} onChange={(e) => setMaximo(e.target.value)} /></td>
      <td className="acciones">
        <button className="boton-pequeno" onClick={guardar}>Guardar</button>
        <span className={estado.startsWith('Guardado') ? 'mensaje-ok' : 'mensaje-error'}>
          {estado || (guardado ? '' : 'Pendiente')}
        </span>
      </td>
    </tr>
  );
}
