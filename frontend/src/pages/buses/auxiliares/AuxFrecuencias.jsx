/**
 * Tablas auxiliares - Frecuencias por trayecto y franja horaria (mínima, óptima y máxima).
 */
import { useEffect, useState } from 'react';
import { peticion } from '../../../api.js';

const formularioVacio = {
  aux_trayecto_id: '', hora_inicio: '', hora_fin: '',
  frecuencia_minima: '', frecuencia_optima: '', frecuencia_maxima: '',
};

export default function AuxFrecuencias() {
  const [trayectos, setTrayectos] = useState([]);
  const [frecuencias, setFrecuencias] = useState([]);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [error, setError] = useState('');

  async function cargar() {
    try {
      setTrayectos(await peticion('GET', '/auxiliares/trayectos'));
      setFrecuencias(await peticion('GET', '/auxiliares/frecuencias'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  function cambiar(campo, valor) {
    setFormulario({ ...formulario, [campo]: valor });
  }

  async function guardar(evento) {
    evento.preventDefault();
    setError('');
    const { frecuencia_minima, frecuencia_optima, frecuencia_maxima } = formulario;
    if (Number(frecuencia_minima) > Number(frecuencia_optima) || Number(frecuencia_optima) > Number(frecuencia_maxima)) {
      setError('Debe cumplirse: frecuencia mínima ≤ óptima ≤ máxima');
      return;
    }
    try {
      await peticion('POST', '/auxiliares/frecuencias', {
        ...formulario,
        aux_trayecto_id: Number(formulario.aux_trayecto_id),
        frecuencia_minima: Number(frecuencia_minima),
        frecuencia_optima: Number(frecuencia_optima),
        frecuencia_maxima: Number(frecuencia_maxima),
      });
      setFormulario({ ...formularioVacio, aux_trayecto_id: formulario.aux_trayecto_id });
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  async function eliminar(frecuencia) {
    if (!window.confirm('¿Eliminar esta franja?')) return;
    try {
      await peticion('DELETE', '/auxiliares/frecuencias/' + frecuencia.id);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  if (trayectos.length === 0) {
    return (
      <div>
        <h3>Frecuencias</h3>
        <p className="aviso">Primero registre al menos un trayecto auxiliar.</p>
      </div>
    );
  }

  return (
    <div>
      <h3>Frecuencias</h3>
      <p className="texto-suave">Cada cuántos minutos sale un bus, por trayecto y franja horaria. Las franjas de un trayecto no se pueden cruzar.</p>

      <form onSubmit={guardar} className="formulario-linea">
        <div>
          <label htmlFor="aux-fr-trayecto">Trayecto</label>
          <select id="aux-fr-trayecto" value={formulario.aux_trayecto_id} onChange={(e) => cambiar('aux_trayecto_id', e.target.value)} required>
            <option value="">-- Seleccione --</option>
            {trayectos.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="aux-fr-inicio">Hora inicio</label>
          <input id="aux-fr-inicio" type="time" value={formulario.hora_inicio} onChange={(e) => cambiar('hora_inicio', e.target.value)} required />
        </div>
        <div>
          <label htmlFor="aux-fr-fin">Hora fin</label>
          <input id="aux-fr-fin" type="time" value={formulario.hora_fin} onChange={(e) => cambiar('hora_fin', e.target.value)} required />
        </div>
        <div>
          <label htmlFor="aux-fr-min">Mínima (min)</label>
          <input id="aux-fr-min" className="input-tiempo" type="number" min="1" value={formulario.frecuencia_minima} onChange={(e) => cambiar('frecuencia_minima', e.target.value)} required />
        </div>
        <div>
          <label htmlFor="aux-fr-opt">Óptima (min)</label>
          <input id="aux-fr-opt" className="input-tiempo" type="number" min="1" value={formulario.frecuencia_optima} onChange={(e) => cambiar('frecuencia_optima', e.target.value)} required />
        </div>
        <div>
          <label htmlFor="aux-fr-max">Máxima (min)</label>
          <input id="aux-fr-max" className="input-tiempo" type="number" min="1" value={formulario.frecuencia_maxima} onChange={(e) => cambiar('frecuencia_maxima', e.target.value)} required />
        </div>
        <button type="submit">Agregar</button>
      </form>

      {error && <p className="mensaje-error">{error}</p>}

      <table>
        <thead>
          <tr><th>Trayecto</th><th>Franja horaria</th><th>Mínima</th><th>Óptima</th><th>Máxima</th><th>Acciones</th></tr>
        </thead>
        <tbody>
          {frecuencias.length === 0 && <tr><td colSpan="6" className="sin-datos">Aún no hay frecuencias auxiliares</td></tr>}
          {frecuencias.map((f) => (
            <tr key={f.id}>
              <td>{f.trayecto}</td>
              <td className="dato">{f.hora_inicio} - {f.hora_fin}</td>
              <td className="dato">{f.frecuencia_minima} min</td>
              <td className="dato">{f.frecuencia_optima} min</td>
              <td className="dato">{f.frecuencia_maxima} min</td>
              <td className="acciones">
                <button className="boton-pequeno boton-peligro" onClick={() => eliminar(f)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
