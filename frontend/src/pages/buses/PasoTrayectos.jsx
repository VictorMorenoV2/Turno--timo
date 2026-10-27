/**
 * Paso 3: nombre de los trayectos y su distancia en kilómetros.
 */
import { useEffect, useState } from 'react';
import { peticion } from '../../api.js';

export default function PasoTrayectos({ cuadroId }) {
  const [trayectos, setTrayectos] = useState([]);
  const [nombre, setNombre] = useState('');
  const [distancia, setDistancia] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState('');

  async function cargarTrayectos() {
    try {
      const datos = await peticion('GET', '/cuadros/' + cuadroId + '/trayectos');
      setTrayectos(datos);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargarTrayectos();
  }, [cuadroId]);

  function limpiarFormulario() {
    setNombre('');
    setDistancia('');
    setEditandoId(null);
  }

  async function guardar(evento) {
    evento.preventDefault();
    setError('');
    try {
      const datos = { cuadro_id: cuadroId, nombre, distancia_km: Number(distancia) };
      if (editandoId) {
        await peticion('PUT', '/trayectos/' + editandoId, datos);
      } else {
        await peticion('POST', '/trayectos', datos);
      }
      limpiarFormulario();
      cargarTrayectos();
    } catch (err) {
      setError(err.message);
    }
  }

  function editar(trayecto) {
    setEditandoId(trayecto.id);
    setNombre(trayecto.nombre);
    setDistancia(trayecto.distancia_km);
  }

  async function eliminar(trayecto) {
    if (!window.confirm(`¿Eliminar el trayecto "${trayecto.nombre}"?`)) return;
    try {
      await peticion('DELETE', '/trayectos/' + trayecto.id);
      cargarTrayectos();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h3>Paso 3 · Trayectos</h3>
      <p className="texto-suave">Registre los trayectos que se van a programar y su distancia.</p>

      <form onSubmit={guardar} className="formulario-linea">
        <div>
          <label>Nombre del trayecto</label>
          <input
            type="text"
            placeholder="Ej: Portal Norte - Centro"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Distancia (km)</label>
          <input type="number" min="0.1" step="0.1" value={distancia} onChange={(e) => setDistancia(e.target.value)} required />
        </div>
        <button type="submit">{editandoId ? 'Guardar cambios' : 'Agregar trayecto'}</button>
        {editandoId && <button type="button" className="boton-secundario" onClick={limpiarFormulario}>Cancelar</button>}
      </form>

      {error && <p className="mensaje-error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Trayecto</th>
            <th>Distancia (km)</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {trayectos.length === 0 && (
            <tr><td colSpan="3" className="sin-datos">Aún no hay trayectos registrados</td></tr>
          )}
          {trayectos.map((trayecto) => (
            <tr key={trayecto.id}>
              <td>{trayecto.nombre}</td>
              <td className="dato">{trayecto.distancia_km}</td>
              <td className="acciones">
                <button className="boton-pequeno" onClick={() => editar(trayecto)}>Editar</button>
                <button className="boton-pequeno boton-peligro" onClick={() => eliminar(trayecto)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
