/**
 * Tablas auxiliares - Trayectos (nombre, distancia y tiempo de recorrido mínimo, óptimo y máximo).
 */
import { useEffect, useState } from 'react';
import { peticion } from '../../../api.js';

const formularioVacio = { nombre: '', distancia_km: '', tiempo_minimo: '', tiempo_optimo: '', tiempo_maximo: '' };

export default function AuxTrayectos() {
  const [trayectos, setTrayectos] = useState([]);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState('');

  async function cargar() {
    try {
      setTrayectos(await peticion('GET', '/auxiliares/trayectos'));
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

  function limpiar() {
    setFormulario(formularioVacio);
    setEditandoId(null);
  }

  async function guardar(evento) {
    evento.preventDefault();
    setError('');
    const datos = {
      nombre: formulario.nombre,
      distancia_km: Number(formulario.distancia_km),
      tiempo_minimo: Number(formulario.tiempo_minimo),
      tiempo_optimo: Number(formulario.tiempo_optimo),
      tiempo_maximo: Number(formulario.tiempo_maximo),
    };
    if (datos.tiempo_minimo > datos.tiempo_optimo || datos.tiempo_optimo > datos.tiempo_maximo) {
      setError('Debe cumplirse: mínimo ≤ óptimo ≤ máximo');
      return;
    }
    try {
      if (editandoId) {
        await peticion('PUT', '/auxiliares/trayectos/' + editandoId, datos);
      } else {
        await peticion('POST', '/auxiliares/trayectos', datos);
      }
      limpiar();
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  function editar(trayecto) {
    setEditandoId(trayecto.id);
    setFormulario({
      nombre: trayecto.nombre,
      distancia_km: trayecto.distancia_km,
      tiempo_minimo: trayecto.tiempo_minimo,
      tiempo_optimo: trayecto.tiempo_optimo,
      tiempo_maximo: trayecto.tiempo_maximo,
    });
  }

  async function eliminar(trayecto) {
    if (!window.confirm(`¿Eliminar el trayecto auxiliar "${trayecto.nombre}" con sus frecuencias y tiempos en vacío?`)) return;
    try {
      await peticion('DELETE', '/auxiliares/trayectos/' + trayecto.id);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h3>Trayectos</h3>
      <p className="texto-suave">El tiempo de recorrido se registra en minutos: mínimo ≤ óptimo ≤ máximo.</p>
      <form onSubmit={guardar} className="formulario-linea">
        <div>
          <label htmlFor="aux-tr-nombre">Nombre del trayecto</label>
          <input id="aux-tr-nombre" type="text" placeholder="Ej: Portal Norte - Centro" value={formulario.nombre} onChange={(e) => cambiar('nombre', e.target.value)} required />
        </div>
        <div>
          <label htmlFor="aux-tr-km">Distancia (km)</label>
          <input id="aux-tr-km" className="input-tiempo" type="number" min="0.1" step="0.1" value={formulario.distancia_km} onChange={(e) => cambiar('distancia_km', e.target.value)} required />
        </div>
        <div>
          <label htmlFor="aux-tr-min">Mínimo</label>
          <input id="aux-tr-min" className="input-tiempo" type="number" min="1" value={formulario.tiempo_minimo} onChange={(e) => cambiar('tiempo_minimo', e.target.value)} required />
        </div>
        <div>
          <label htmlFor="aux-tr-opt">Óptimo</label>
          <input id="aux-tr-opt" className="input-tiempo" type="number" min="1" value={formulario.tiempo_optimo} onChange={(e) => cambiar('tiempo_optimo', e.target.value)} required />
        </div>
        <div>
          <label htmlFor="aux-tr-max">Máximo</label>
          <input id="aux-tr-max" className="input-tiempo" type="number" min="1" value={formulario.tiempo_maximo} onChange={(e) => cambiar('tiempo_maximo', e.target.value)} required />
        </div>
        <button type="submit">{editandoId ? 'Guardar cambios' : 'Agregar trayecto'}</button>
        {editandoId && <button type="button" className="boton-secundario" onClick={limpiar}>Cancelar</button>}
      </form>

      {error && <p className="mensaje-error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Trayecto</th><th>Distancia (km)</th><th>Mínimo</th><th>Óptimo</th><th>Máximo</th>
            <th>Franjas</th><th>Usado en cuadros</th><th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {trayectos.length === 0 && <tr><td colSpan="8" className="sin-datos">Aún no hay trayectos auxiliares</td></tr>}
          {trayectos.map((t) => (
            <tr key={t.id}>
              <td>{t.nombre}</td>
              <td className="dato">{t.distancia_km}</td>
              <td className="dato">{t.tiempo_minimo} min</td>
              <td className="dato">{t.tiempo_optimo} min</td>
              <td className="dato">{t.tiempo_maximo} min</td>
              <td className="dato">{t.total_frecuencias}</td>
              <td className="dato">{t.total_cuadros}</td>
              <td className="acciones">
                <button className="boton-pequeno" onClick={() => editar(t)}>Editar</button>
                <button className="boton-pequeno boton-peligro" onClick={() => eliminar(t)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
