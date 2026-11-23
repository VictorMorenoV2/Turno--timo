/**
 * Tablas auxiliares - Conductores: listado con buscador, crear, editar y eliminar.
 */
import { useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { peticion } from '../../../api.js';
import { formatearFecha } from '../../../utils/tiempo.js';
import VentanaConductor from './VentanaConductor.jsx';

export default function AuxConductores() {
  const [conductores, setConductores] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [editando, setEditando] = useState(null); // null = cerrada, {} = nuevo, {..} = editar
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  async function cargar() {
    try {
      setConductores(await peticion('GET', '/conductores?buscar=' + encodeURIComponent(buscar)));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  function enviarBusqueda(evento) {
    evento.preventDefault();
    cargar();
  }

  async function eliminar(conductor) {
    if (!window.confirm(`¿Eliminar al conductor ${conductor.nombre_completo}?`)) return;
    try {
      await peticion('DELETE', '/conductores/' + conductor.id);
      setAviso('Conductor eliminado');
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  function alGuardar(mensaje) {
    setEditando(null);
    setAviso(mensaje);
    cargar();
  }

  const activos = conductores.filter((c) => c.activo).length;

  return (
    <div>
      <div className="titulo-con-accion">
        <div>
          <h3>Conductores</h3>
          <p className="texto-suave">Universo U: todos los conductores de la empresa.</p>
        </div>
        <button type="button" onClick={() => setEditando({})}>
          <UserPlus size={16} /> Nuevo conductor
        </button>
      </div>

      <div className="barra-acciones">
        <form className="buscador" onSubmit={enviarBusqueda}>
          <input type="text" placeholder="Buscar por nombre o documento" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
          <button type="submit" className="boton-secundario">Buscar</button>
        </form>
        <div className="lista-chips">
          <span className="chip dato">{conductores.length} conductores</span>
          <span className="chip dato">{activos} activos</span>
        </div>
      </div>

      {error && <p className="mensaje-error">{error}</p>}
      {aviso && <p className="mensaje-ok">{aviso}</p>}

      <table>
        <thead>
          <tr>
            <th>Conductor</th>
            <th>Documento</th>
            <th>Edad</th>
            <th>Licencia</th>
            <th>Contacto</th>
            <th>Desplaz.</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {conductores.length === 0 && <tr><td colSpan="8" className="sin-datos">Aún no hay conductores registrados</td></tr>}
          {conductores.map((c) => (
            <tr key={c.id}>
              <td><strong>{c.nombre_completo}</strong></td>
              <td className="dato">{c.tipo_documento} {c.numero_documento}</td>
              <td className="dato">{c.edad}</td>
              <td className="celda-contacto">
                <span className="dato">{c.licencia_categoria} · {c.licencia_numero}</span>
                <small className={c.licencia_vigente ? '' : 'texto-alerta'}>
                  {c.licencia_vigente ? 'Vence ' : '⚠ Vencida '} {formatearFecha(c.licencia_vencimiento)}
                </small>
              </td>
              <td className="celda-contacto">
                <span className="dato">{c.telefono}</span>
                {c.correo && <small>{c.correo}</small>}
              </td>
              <td className="dato">{c.tiempo_desplazamiento} min</td>
              <td>
                <div className="lista-chips">
                  <span className={'estado ' + (c.activo ? 'estado-activo' : 'estado-inactivo')}>{c.activo ? 'Activo' : 'Retirado'}</span>
                  {c.novedades_hoy && <span className="estado estado-sin-rol">Hoy: {c.novedades_hoy}</span>}
                </div>
              </td>
              <td className="acciones">
                <button className="boton-pequeno" onClick={() => setEditando(c)}>Editar</button>
                <button className="boton-pequeno boton-peligro" onClick={() => eliminar(c)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editando && <VentanaConductor conductor={editando} alCerrar={() => setEditando(null)} alGuardar={alGuardar} />}
    </div>
  );
}
