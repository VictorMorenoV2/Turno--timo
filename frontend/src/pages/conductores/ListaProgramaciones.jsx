/**
 * Programación de Conductores - página principal.
 *  - Cuadros bloqueados de Programación de Buses: el usuario elige para cuál quiere programar conductores.
 *  - Programaciones ya creadas (en borrador o confirmadas).
 *
 * Si se llega con ?cuadro=ID (desde el botón del cuadro bloqueado) se abre directo la ventana de nueva programación.
 */
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CalendarPlus, Database, Lock } from 'lucide-react';
import Encabezado from '../../components/Encabezado.jsx';
import Ventana from '../../components/Ventana.jsx';
import { peticion } from '../../api.js';
import { fechaMasDias, formatearFecha } from '../../utils/tiempo.js';

export default function ListaProgramaciones() {
  const navegar = useNavigate();
  const [parametrosUrl] = useSearchParams();
  const [cuadros, setCuadros] = useState([]);
  const [programaciones, setProgramaciones] = useState([]);
  const [nueva, setNueva] = useState(null); // { cuadro_id, fecha_operacion } cuando la ventana está abierta
  const [error, setError] = useState('');
  const [errorVentana, setErrorVentana] = useState('');

  async function cargar() {
    try {
      setCuadros(await peticion('GET', '/programacion-conductores/cuadros'));
      setProgramaciones(await peticion('GET', '/programacion-conductores'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargar();
    const cuadro = parametrosUrl.get('cuadro');
    if (cuadro) abrirNueva(Number(cuadro));
  }, []);

  function abrirNueva(cuadroId) {
    setErrorVentana('');
    setNueva({ cuadro_id: cuadroId || '', fecha_operacion: fechaMasDias(1) });
  }

  async function crear(evento) {
    evento.preventDefault();
    setErrorVentana('');
    try {
      const r = await peticion('POST', '/programacion-conductores', {
        cuadro_id: Number(nueva.cuadro_id),
        fecha_operacion: nueva.fecha_operacion,
      });
      navegar('/conductores/programaciones/' + r.id);
    } catch (err) {
      setErrorVentana(err.message);
    }
  }

  async function eliminar(programacion) {
    if (!window.confirm(`¿Eliminar la programación #${programacion.id} (${programacion.cuadro})?`)) return;
    try {
      await peticion('DELETE', '/programacion-conductores/' + programacion.id);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <Encabezado />
      <main className="contenedor contenedor-ancho">
        <Link to="/" className="enlace-volver">← Volver al menú</Link>
        <p className="etiqueta-seccion">Módulo 3</p>
        <h2>Programación de Conductores</h2>
        <p className="texto-suave">
          Seleccione un cuadro bloqueado de Programación de Buses y una fecha de operación para asignar conductores a sus buses.
        </p>

        <div className="barra-acciones">
          <div />
          <div className="botones-derecha">
            <button className="boton-secundario" onClick={() => navegar('/conductores/auxiliares')}>
              <Database size={16} /> Tablas auxiliares
            </button>
            <button onClick={() => abrirNueva()} disabled={cuadros.length === 0}>
              <CalendarPlus size={16} /> Nueva programación
            </button>
          </div>
        </div>

        {error && <p className="mensaje-error">{error}</p>}

        <div className="panel">
          <h3>Cuadros bloqueados disponibles</h3>
          <table>
            <thead>
              <tr><th>Cuadro</th><th>Servicios</th><th>Buses</th><th>Viajes</th><th>Bloqueado</th><th>Programaciones</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {cuadros.length === 0 && (
                <tr><td colSpan="7" className="sin-datos">No hay cuadros bloqueados. Confirme la solución definitiva de un cuadro en Programación de Buses.</td></tr>
              )}
              {cuadros.map((c) => (
                <tr key={c.id}>
                  <td><Lock size={12} /> <strong>{c.nombre}</strong></td>
                  <td>{c.trayectos}</td>
                  <td className="dato">{c.buses_usados}</td>
                  <td className="dato">{c.total_viajes}</td>
                  <td className="dato">{formatearFecha(c.bloqueado_en)}</td>
                  <td className="dato">{c.programaciones} ({c.confirmadas} confirmadas)</td>
                  <td className="acciones">
                    <button className="boton-pequeno" onClick={() => abrirNueva(c.id)}>Programar conductores</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel">
          <h3>Programaciones</h3>
          <table>
            <thead>
              <tr>
                <th>#</th><th>Cuadro</th><th>Fecha de operación</th><th>Seleccionados</th><th>Asignados</th>
                <th>Viajes con conductor</th><th>Estado</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {programaciones.length === 0 && <tr><td colSpan="8" className="sin-datos">Aún no hay programaciones</td></tr>}
              {programaciones.map((g) => (
                <tr key={g.id}>
                  <td className="dato">{g.id}</td>
                  <td>{g.cuadro}</td>
                  <td className="dato">{formatearFecha(g.fecha_operacion)}</td>
                  <td className="dato">{g.seleccionados}</td>
                  <td className="dato">{g.conductores_usados ?? '—'}</td>
                  <td className="dato">
                    {g.programada ? `${g.viajes_cubiertos}/${g.total_viajes} (${Number(g.cobertura).toLocaleString('es-CO')} %)` : 'Sin calcular'}
                  </td>
                  <td>
                    {g.estado === 'CONFIRMADA'
                      ? <span className="estado estado-bloqueado"><Lock size={11} /> CONFIRMADA</span>
                      : <span className="estado estado-borrador">BORRADOR</span>}
                  </td>
                  <td className="acciones">
                    <button className="boton-pequeno" onClick={() => navegar('/conductores/programaciones/' + g.id)}>
                      {g.estado === 'CONFIRMADA' ? 'Ver' : 'Abrir'}
                    </button>
                    {g.estado !== 'CONFIRMADA' && (
                      <button className="boton-pequeno boton-peligro" onClick={() => eliminar(g)}>Eliminar</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {nueva && (
        <Ventana titulo="Nueva programación de conductores" icono={CalendarPlus} ancho={480} alCerrar={() => setNueva(null)}>
          <form onSubmit={crear}>
            <label htmlFor="nueva-cuadro">Cuadro bloqueado</label>
            <select id="nueva-cuadro" value={nueva.cuadro_id} onChange={(e) => setNueva({ ...nueva, cuadro_id: e.target.value })} required>
              <option value="">-- Seleccione --</option>
              {cuadros.map((c) => <option key={c.id} value={c.id}>{c.nombre} · {c.buses_usados} buses</option>)}
            </select>

            <label htmlFor="nueva-fecha">Fecha de operación</label>
            <input
              id="nueva-fecha"
              type="date"
              min={fechaMasDias(0)}
              value={nueva.fecha_operacion}
              onChange={(e) => setNueva({ ...nueva, fecha_operacion: e.target.value })}
              required
            />
            <p className="ayuda">Con esta fecha se calculan las novedades, las licencias vencidas y los conductores ocupados.</p>

            {errorVentana && <p className="mensaje-error">{errorVentana}</p>}
            <div className="ventana-botones">
              <button type="button" className="boton-secundario" onClick={() => setNueva(null)}>Cancelar</button>
              <button type="submit">Crear programación</button>
            </div>
          </form>
        </Ventana>
      )}
    </div>
  );
}
