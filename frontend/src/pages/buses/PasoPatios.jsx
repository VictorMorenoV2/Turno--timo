/**
 * Paso 2: patios del cuadro y cuántos buses tiene cada patio.
 */
import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { peticion } from '../../api.js';
import VentanaImportar from './VentanaImportar.jsx';

export default function PasoPatios({ cuadroId }) {
  const [patios, setPatios] = useState([]);
  const [importando, setImportando] = useState(false); // ventana de importar abierta
  const [aviso, setAviso] = useState('');
  const [nombre, setNombre] = useState('');
  const [cantidadBuses, setCantidadBuses] = useState('');
  const [editandoId, setEditandoId] = useState(null); // id del patio que se está editando
  const [error, setError] = useState('');

  async function cargarPatios() {
    try {
      const datos = await peticion('GET', '/cuadros/' + cuadroId + '/patios');
      setPatios(datos);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargarPatios();
  }, [cuadroId]);

  function limpiarFormulario() {
    setNombre('');
    setCantidadBuses('');
    setEditandoId(null);
  }

  async function guardar(evento) {
    evento.preventDefault();
    setError('');
    try {
      const datos = { cuadro_id: cuadroId, nombre, cantidad_buses: Number(cantidadBuses) };
      if (editandoId) {
        await peticion('PUT', '/patios/' + editandoId, datos);
      } else {
        await peticion('POST', '/patios', datos);
      }
      limpiarFormulario();
      cargarPatios();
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
    if (!window.confirm(`¿Eliminar el patio "${patio.nombre}"?`)) return;
    try {
      await peticion('DELETE', '/patios/' + patio.id);
      cargarPatios();
    } catch (err) {
      setError(err.message);
    }
  }

  // Suma de todos los buses del cuadro
  let totalBuses = 0;
  patios.forEach((p) => { totalBuses += p.cantidad_buses; });

  return (
    <div>
      <div className="titulo-con-accion">
        <div>
          <h3>Paso 2 · Patios y buses por patio</h3>
          <p className="texto-suave">Registre los patios desde cero o impórtelos de las tablas auxiliares.</p>
        </div>
        <button type="button" className="boton-secundario" onClick={() => setImportando(true)}>
          <Download size={16} /> Importar de tablas auxiliares
        </button>
      </div>

      {aviso && <p className="mensaje-ok">{aviso}</p>}
      {importando && (
        <VentanaImportar
          tipo="patios"
          cuadroId={cuadroId}
          alCerrar={() => setImportando(false)}
          alImportar={(mensaje) => {
            setImportando(false);
            setAviso(mensaje);
            cargarPatios();
          }}
        />
      )}

      <form onSubmit={guardar} className="formulario-linea">
        <div>
          <label>Nombre del patio</label>
          <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
        </div>
        <div>
          <label>Cantidad de buses</label>
          <input type="number" min="1" value={cantidadBuses} onChange={(e) => setCantidadBuses(e.target.value)} required />
        </div>
        <button type="submit">{editandoId ? 'Guardar cambios' : 'Agregar patio'}</button>
        {editandoId && <button type="button" className="boton-secundario" onClick={limpiarFormulario}>Cancelar</button>}
      </form>

      {error && <p className="mensaje-error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Patio</th>
            <th>Buses</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {patios.length === 0 && (
            <tr><td colSpan="3" className="sin-datos">Aún no hay patios registrados</td></tr>
          )}
          {patios.map((patio) => (
            <tr key={patio.id}>
              <td>{patio.nombre}</td>
              <td className="dato">{patio.cantidad_buses}</td>
              <td className="acciones">
                <button className="boton-pequeno" onClick={() => editar(patio)}>Editar</button>
                <button className="boton-pequeno boton-peligro" onClick={() => eliminar(patio)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
        {patios.length > 0 && (
          <tfoot>
            <tr>
              <td><strong>Total ({patios.length} patios)</strong></td>
              <td className="dato"><strong>{totalBuses} buses</strong></td>
              <td></td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
