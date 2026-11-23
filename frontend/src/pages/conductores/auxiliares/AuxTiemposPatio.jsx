/**
 * Tablas auxiliares - Tiempo de desplazamiento de un conductor a cada patio.
 * Si no se registra un tiempo específico, se usa el tiempo por defecto del conductor.
 */
import { useEffect, useState } from 'react';
import { peticion } from '../../../api.js';

// Fila de un patio con su campo de minutos
function FilaTiempo({ fila, alGuardar }) {
  const [minutos, setMinutos] = useState(fila.minutos ?? '');
  const [estado, setEstado] = useState('');

  async function guardar(valor) {
    try {
      const r = await alGuardar(fila.aux_patio_id, valor);
      setEstado(r.mensaje);
      if (valor === null) setMinutos('');
    } catch (err) {
      setEstado(err.message);
    }
  }

  return (
    <tr>
      <td>{fila.patio}</td>
      <td>
        <input
          className="input-tiempo"
          type="number"
          min="0"
          max="300"
          placeholder={String(fila.por_defecto)}
          aria-label={'Minutos hasta ' + fila.patio}
          value={minutos}
          onChange={(e) => setMinutos(e.target.value)}
        />
      </td>
      <td className="dato">{minutos === '' ? fila.por_defecto + ' min (por defecto)' : minutos + ' min'}</td>
      <td className="acciones">
        <button className="boton-pequeno" onClick={() => guardar(minutos === '' ? null : Number(minutos))}>Guardar</button>
        <button className="boton-pequeno boton-secundario" onClick={() => guardar(null)}>Usar por defecto</button>
        <span className="ayuda">{estado}</span>
      </td>
    </tr>
  );
}

export default function AuxTiemposPatio() {
  const [conductores, setConductores] = useState([]);
  const [conductorId, setConductorId] = useState('');
  const [filas, setFilas] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    peticion('GET', '/conductores').then(setConductores).catch((err) => setError(err.message));
  }, []);

  async function elegirConductor(id) {
    setConductorId(id);
    setFilas([]);
    if (!id) return;
    try {
      setFilas(await peticion('GET', '/conductores/' + id + '/tiempos'));
    } catch (err) {
      setError(err.message);
    }
  }

  function guardar(auxPatioId, minutos) {
    return peticion('PUT', '/conductores/' + conductorId + '/tiempos', { aux_patio_id: auxPatioId, minutos });
  }

  return (
    <div>
      <h3>Tiempos de desplazamiento a los patios</h3>
      <p className="texto-suave">
        Minutos que tarda el conductor desde su casa hasta cada patio de las tablas auxiliares de buses.
        En la programación no se asigna a un patio que quede más lejos que el desplazamiento máximo permitido.
      </p>
      {error && <p className="mensaje-error">{error}</p>}

      <div className="formulario-linea">
        <div>
          <label htmlFor="tiempo-conductor">Conductor</label>
          <select id="tiempo-conductor" value={conductorId} onChange={(e) => elegirConductor(e.target.value)}>
            <option value="">-- Seleccione --</option>
            {conductores.map((c) => <option key={c.id} value={c.id}>{c.nombre_completo}</option>)}
          </select>
        </div>
      </div>

      {conductorId && filas.length === 0 && (
        <p className="aviso">No hay patios en las tablas auxiliares de Programación de Buses.</p>
      )}
      {filas.length > 0 && (
        <table>
          <thead><tr><th>Patio</th><th>Minutos específicos</th><th>Tiempo que se usará</th><th></th></tr></thead>
          <tbody>
            {filas.map((fila) => <FilaTiempo key={conductorId + '-' + fila.aux_patio_id} fila={fila} alGuardar={guardar} />)}
          </tbody>
        </table>
      )}
    </div>
  );
}
