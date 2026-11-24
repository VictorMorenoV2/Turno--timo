/**
 * Programación de Buses - Lista de cuadros.
 * Permite buscar los cuadros creados, abrirlos, copiarlos, eliminarlos o crear uno nuevo.
 */
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, Database, Lock } from 'lucide-react';
import Encabezado from '../../components/Encabezado.jsx';
import { peticion } from '../../api.js';
import VentanaCopiarCuadro from './VentanaCopiarCuadro.jsx';

export default function ListaCuadros() {
  const navegar = useNavigate();
  const [cuadros, setCuadros] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [error, setError] = useState('');
  const [cuadroACopiar, setCuadroACopiar] = useState(null); // cuadro de la ventana "Copiar cuadro"

  async function cargarCuadros() {
    try {
      const datos = await peticion('GET', '/cuadros?buscar=' + encodeURIComponent(buscar));
      setCuadros(datos);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  // Cargar la lista al abrir la pantalla
  useEffect(() => {
    cargarCuadros();
  }, []);

  function enviarBusqueda(evento) {
    evento.preventDefault();
    cargarCuadros();
  }

  async function eliminar(cuadro) {
    if (!window.confirm(`¿Eliminar el cuadro "${cuadro.nombre}"? Se borrarán todos sus datos.`)) return;
    try {
      await peticion('DELETE', '/cuadros/' + cuadro.id);
      cargarCuadros();
    } catch (err) {
      setError(err.message);
    }
  }

  // Al crear la copia se abre directamente en el editor, en el paso 1
  function alCopiar(cuadroNuevo, mensaje) {
    navegar('/buses/cuadros/' + cuadroNuevo.nuevo_id, { state: { paso: 1, mensaje } });
  }

  return (
    <div>
      <Encabezado />
      <main className="contenedor contenedor-ancho">
        <Link to="/" className="enlace-volver">← Volver al menú</Link>
        <h2>Programación de Buses</h2>
        <p className="texto-suave">Un cuadro es el marco de trabajo donde se parametriza la programación de buses.</p>

        <div className="barra-acciones">
          <form className="buscador" onSubmit={enviarBusqueda}>
            <input
              type="text"
              placeholder="Buscar por nombre o descripción"
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
            />
            <button type="submit" className="boton-secundario">Buscar</button>
          </form>
          <div className="botones-derecha">
            <button className="boton-secundario" onClick={() => navegar('/buses/auxiliares')}>
              <Database size={16} /> Tablas auxiliares
            </button>
            <button onClick={() => navegar('/buses/cuadros/nuevo')}>+ Nuevo cuadro</button>
          </div>
        </div>

        {error && <p className="mensaje-error">{error}</p>}

        <div className="panel">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Patios</th>
                <th>Buses</th>
                <th>Trayectos</th>
                <th>Estado</th>
                <th>Solución</th>
                <th>Creado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cuadros.length === 0 && (
                <tr>
                  <td colSpan="9" className="sin-datos">No hay cuadros para mostrar</td>
                </tr>
              )}
              {cuadros.map((cuadro) => (
                <tr key={cuadro.id}>
                  <td><strong>{cuadro.nombre}</strong></td>
                  <td>{cuadro.descripcion}</td>
                  <td className="dato">{cuadro.total_patios}</td>
                  <td className="dato">{cuadro.total_buses}</td>
                  <td className="dato">{cuadro.total_trayectos}</td>
                  <td>
                    <span className={'estado estado-' + cuadro.estado.toLowerCase()}>
                      {cuadro.estado === 'BLOQUEADO' && <Lock size={11} />} {cuadro.estado}
                    </span>
                  </td>
                  <td className="dato">{cuadro.solucion_id ? cuadro.solucion_buses + ' buses' : '—'}</td>
                  <td className="dato">{new Date(cuadro.creado_en).toLocaleDateString()}</td>
                  <td className="acciones">
                    {/* botones-fila: si no caben en una línea, bajan a la siguiente en vez de cortarse */}
                    <div className="botones-fila">
                      <button className="boton-pequeno" onClick={() => navegar('/buses/cuadros/' + cuadro.id)}>
                        {cuadro.estado === 'BLOQUEADO' ? 'Ver' : 'Abrir'}
                      </button>
                      {/* Cualquier cuadro se puede copiar, también uno bloqueado */}
                      <button className="boton-pequeno boton-secundario" onClick={() => setCuadroACopiar(cuadro)}>
                        <Copy size={13} /> Copiar
                      </button>
                      {/* Un cuadro bloqueado no se puede eliminar (PostgreSQL también lo impide) */}
                      {cuadro.estado !== 'BLOQUEADO' && (
                        <button className="boton-pequeno boton-peligro" onClick={() => eliminar(cuadro)}>Eliminar</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {cuadroACopiar && (
        <VentanaCopiarCuadro cuadro={cuadroACopiar} alCopiar={alCopiar} alCerrar={() => setCuadroACopiar(null)} />
      )}
    </div>
  );
}
