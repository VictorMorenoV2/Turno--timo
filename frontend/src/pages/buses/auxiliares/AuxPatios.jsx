/**
 * Tablas auxiliares - Patios (nombre y cantidad de buses).
 */
import { useEffect, useState } from 'react';
import { peticion } from '../../../api.js';

export default function AuxPatios() {
  const [patios, setPatios] = useState([]);
  const [nombre, setNombre] = useState('');
  const [cantidadBuses, setCantidadBuses] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState('');

  async function cargar() {
    try {
      setPatios(await peticion('GET', '/auxiliares/patios'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  function limpiar() {
    setNombre('');
    setCantidadBuses('');
    setEditandoId(null);
  }

  async function guardar(evento) {
    evento.preventDefault();
    setError('');
    try {
      const datos = { nombre, cantidad_buses: Number(cantidadBuses) };
      if (editandoId) {
        await peticion('PUT', '/auxiliares/patios/' + editandoId, datos);
      } else {
        await peticion('POST', '/auxiliares/patios', datos);
      }
      limpiar();
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  function editar(patio) {
    setEditandoId(patio.id);
    setNombre(patio.nombre);
    setCantidadBuses(patio.cantidad_buses);
  }

  async function eliminar(patio) {
    if (!window.confirm(`¿Eliminar el patio auxiliar "${patio.nombre}"? Los cuadros que ya lo importaron no se modifican.`)) return;
    try {
      await peticion('DELETE', '/auxiliares/patios/' + patio.id);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h3>Patios</h3>
      <form onSubmit={guardar} className="formulario-linea">
        <div>
          <label htmlFor="aux-patio-nombre">Nombre del patio</label>
          <input id="aux-patio-nombre" type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="aux-patio-buses">Cantidad de buses</label>
          <input id="aux-patio-buses" type="number" min="1" value={cantidadBuses} onChange={(e) => setCantidadBuses(e.target.value)} required />
        </div>
        <button type="submit">{editandoId ? 'Guardar cambios' : 'Agregar patio'}</button>
        {editandoId && <button type="button" className="boton-secundario" onClick={limpiar}>Cancelar</button>}
      </form>

      {error && <p className="mensaje-error">{error}</p>}

      <table>
        <thead>
          <tr><th>Patio</th><th>Buses</th><th>Usado en cuadros</th><th>Acciones</th></tr>
        </thead>
        <tbody>
          {patios.length === 0 && <tr><td colSpan="4" className="sin-datos">Aún no hay patios auxiliares</td></tr>}
          {patios.map((patio) => (
            <tr key={patio.id}>
              <td>{patio.nombre}</td>
              <td className="dato">{patio.cantidad_buses}</td>
              <td className="dato">{patio.total_cuadros}</td>
              <td className="acciones">
                <button className="boton-pequeno" onClick={() => editar(patio)}>Editar</button>
                <button className="boton-pequeno boton-peligro" onClick={() => eliminar(patio)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
