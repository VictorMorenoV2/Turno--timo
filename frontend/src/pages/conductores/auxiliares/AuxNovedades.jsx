/**
 * Tablas auxiliares - Novedades de los conductores.
 * Cada tipo de novedad forma un conjunto (I, V, P, Su) en la fecha de la programación.
 */
import { useEffect, useState } from 'react';
import { peticion } from '../../../api.js';
import { formatearFecha } from '../../../utils/tiempo.js';

const TIPOS = {
  INCAPACIDAD: 'Incapacidad (I)',
  VACACIONES: 'Vacaciones (V)',
  PERMISO: 'Permiso (P)',
  SUSPENSION: 'Suspensión (Su)',
};

const formularioVacio = { conductor_id: '', tipo: 'INCAPACIDAD', fecha_inicio: '', fecha_fin: '', descripcion: '' };

export default function AuxNovedades() {
  const [conductores, setConductores] = useState([]);
  const [novedades, setNovedades] = useState([]);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [error, setError] = useState('');

  async function cargar() {
    try {
      setConductores(await peticion('GET', '/conductores'));
      setNovedades(await peticion('GET', '/conductores/novedades'));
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
    try {
      await peticion('POST', '/conductores/novedades', { ...formulario, conductor_id: Number(formulario.conductor_id) });
      setFormulario({ ...formularioVacio, tipo: formulario.tipo });
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  async function eliminar(novedad) {
    if (!window.confirm('¿Eliminar esta novedad?')) return;
    try {
      await peticion('DELETE', '/conductores/novedades/' + novedad.id);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h3>Novedades</h3>
      <p className="texto-suave">
        Un conductor con una novedad vigente en la fecha de operación no está disponible. Puede tener dos novedades
        distintas al mismo tiempo (por ejemplo vacaciones e incapacidad): eso es una intersección de conjuntos.
      </p>

      <form onSubmit={guardar} className="formulario-linea">
        <div>
          <label htmlFor="nov-conductor">Conductor</label>
          <select id="nov-conductor" value={formulario.conductor_id} onChange={(e) => cambiar('conductor_id', e.target.value)} required>
            <option value="">-- Seleccione --</option>
            {conductores.map((c) => <option key={c.id} value={c.id}>{c.nombre_completo}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="nov-tipo">Tipo</label>
          <select id="nov-tipo" value={formulario.tipo} onChange={(e) => cambiar('tipo', e.target.value)}>
            {Object.entries(TIPOS).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="nov-inicio">Desde</label>
          <input id="nov-inicio" type="date" value={formulario.fecha_inicio} onChange={(e) => cambiar('fecha_inicio', e.target.value)} required />
        </div>
        <div>
          <label htmlFor="nov-fin">Hasta</label>
          <input id="nov-fin" type="date" value={formulario.fecha_fin} onChange={(e) => cambiar('fecha_fin', e.target.value)} required />
        </div>
        <div>
          <label htmlFor="nov-descripcion">Descripción</label>
          <input id="nov-descripcion" type="text" value={formulario.descripcion} onChange={(e) => cambiar('descripcion', e.target.value)} />
        </div>
        <button type="submit">Agregar</button>
      </form>

      {error && <p className="mensaje-error">{error}</p>}

      <table>
        <thead>
          <tr><th>Conductor</th><th>Tipo</th><th>Desde</th><th>Hasta</th><th>Descripción</th><th>Hoy</th><th>Acciones</th></tr>
        </thead>
        <tbody>
          {novedades.length === 0 && <tr><td colSpan="7" className="sin-datos">No hay novedades registradas</td></tr>}
          {novedades.map((n) => (
            <tr key={n.id}>
              <td>{n.conductor}</td>
              <td><span className="estado estado-sin-rol">{TIPOS[n.tipo]}</span></td>
              <td className="dato">{formatearFecha(n.fecha_inicio)}</td>
              <td className="dato">{formatearFecha(n.fecha_fin)}</td>
              <td>{n.descripcion || '—'}</td>
              <td>{n.vigente_hoy ? <span className="estado estado-inactivo">Vigente</span> : '—'}</td>
              <td className="acciones">
                <button className="boton-pequeno boton-peligro" onClick={() => eliminar(n)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
