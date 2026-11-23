/**
 * Paso 2: Teoría de conjuntos y selección de conductores.
 *
 * PostgreSQL calcula cada conjunto en la fecha de operación (fn_conjuntos_conductores / fn_resumen_conjuntos):
 *   U universo · R retirados · I incapacitados · V vacaciones · P permiso · Su suspendidos
 *   L licencia vencida · C categoría no apta · O ocupados en otra programación confirmada
 *   N = R ∪ I ∪ V ∪ P ∪ Su ∪ L ∪ C ∪ O      D = U − N
 * El usuario elige una cantidad específica de conductores: el conjunto S, que debe cumplir S ⊆ D.
 */
import { useEffect, useState } from 'react';
import { Wand2 } from 'lucide-react';
import { peticion } from '../../api.js';
import DiagramaConjuntos from './DiagramaConjuntos.jsx';

// A qué conjuntos pertenece un conductor
function conjuntosDe(c) {
  const lista = [];
  if (c.inactivo) lista.push('R');
  if (c.incapacitado) lista.push('I');
  if (c.vacaciones) lista.push('V');
  if (c.permiso) lista.push('P');
  if (c.suspendido) lista.push('Su');
  if (c.licencia_vencida) lista.push('L');
  if (c.licencia_no_apta) lista.push('C');
  if (c.ocupado) lista.push('O');
  if (c.disponible) lista.push('D');
  if (c.seleccionado) lista.push('S');
  if (c.asignado) lista.push('A');
  return lista;
}

export default function PasoConjuntos({ datos, alGuardar }) {
  const { programacion } = datos;
  const [conductores, setConductores] = useState([]);
  const [resumen, setResumen] = useState([]);
  const [estimacion, setEstimacion] = useState(null);
  const [seleccionados, setSeleccionados] = useState([]);
  const [cantidad, setCantidad] = useState('');
  const [filtro, setFiltro] = useState('D');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  async function cargar() {
    try {
      const r = await peticion('GET', '/programacion-conductores/' + programacion.id + '/conjuntos');
      setConductores(r.conductores);
      setResumen(r.resumen);
      const elegidos = r.conductores.filter((c) => c.seleccionado).map((c) => c.id);
      setSeleccionados(elegidos);
      const e = await peticion('GET', '/programacion-conductores/' + programacion.id + '/estimacion');
      setEstimacion(e);
      setCantidad(elegidos.length > 0 ? elegidos.length : e.minimo50);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargar();
  }, [programacion.id, programacion.fecha_operacion]);

  function cambiarSeleccion(id) {
    if (seleccionados.includes(id)) {
      setSeleccionados(seleccionados.filter((x) => x !== id));
    } else {
      setSeleccionados([...seleccionados, id]);
    }
  }

  // Toma los N disponibles que viven más cerca de los patios del cuadro
  function seleccionarAutomaticamente() {
    const n = Number(cantidad);
    const disponibles = conductores
      .filter((c) => c.disponible)
      .sort((a, b) => a.desplazamiento_cuadro - b.desplazamiento_cuadro);
    setSeleccionados(disponibles.slice(0, n).map((c) => c.id));
    setMensaje(n > disponibles.length ? `Solo hay ${disponibles.length} conductores disponibles` : '');
  }

  async function guardar() {
    setError('');
    setMensaje('');
    if (Number(cantidad) !== seleccionados.length) {
      setError(`Indicó ${cantidad} conductores pero tiene ${seleccionados.length} seleccionados`);
      return;
    }
    try {
      const r = await peticion('PUT', '/programacion-conductores/' + programacion.id + '/seleccion', { conductores: seleccionados });
      setMensaje(r.mensaje + '. Continúe al paso 3 para calcular la programación.');
      await alGuardar();
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  const valor = (simbolo) => (resumen.find((r) => r.simbolo === simbolo) || {}).cantidad || 0;
  const sumaSubconjuntos = ['R', 'I', 'V', 'P', 'Su', 'L', 'C', 'O'].reduce((suma, s) => suma + valor(s), 0);
  const enVariosConjuntos = sumaSubconjuntos - valor('N');

  const visibles = conductores.filter((c) => {
    if (filtro === 'D') return c.disponible;
    if (filtro === 'N') return !c.disponible;
    if (filtro === 'S') return seleccionados.includes(c.id);
    return true;
  });

  return (
    <div>
      <h3>Paso 2 · Conjuntos de conductores y selección</h3>
      <p className="texto-suave">
        Los conjuntos se calculan para la fecha de operación. Solo se pueden seleccionar conductores del conjunto D (disponibles).
      </p>

      <div className="conjuntos-layout">
        <DiagramaConjuntos resumen={resumen} />
        <table className="tabla-conjuntos">
          <thead><tr><th>Conjunto</th><th>Significado</th><th>|·|</th></tr></thead>
          <tbody>
            {resumen.map((r) => (
              <tr key={r.simbolo} className={'fila-' + r.grupo}>
                <td className="dato"><strong>{r.simbolo}</strong></td>
                <td>{r.nombre}<small>{r.descripcion}</small></td>
                <td className="dato">{r.cantidad}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="ayuda formula">
        Principio de inclusión-exclusión: la suma de los subconjuntos de N es {sumaSubconjuntos} y |N| = {valor('N')},
        así que {enVariosConjuntos} conductor{enVariosConjuntos === 1 ? '' : 'es'} pertenece{enVariosConjuntos === 1 ? '' : 'n'} a más de un conjunto a la vez (intersecciones).
      </p>

      {estimacion && (
        <div className="aviso aviso-info">
          Este cuadro se divide en <strong>{estimacion.tramos} tramos</strong> de trabajo ({estimacion.totalViajes} viajes, {estimacion.buses} buses).
          Se estiman <strong>{estimacion.minimo50} conductores</strong> para cubrir el 50 % de los viajes y
          <strong> {estimacion.minimo100}</strong> para cubrir el 100 %.
        </div>
      )}

      <div className="barra-optimizar">
        <div>
          <label htmlFor="cantidad">Cantidad de conductores (|S|)</label>
          <input id="cantidad" className="input-tiempo" type="number" min="1" value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
        </div>
        <button type="button" className="boton-secundario" onClick={seleccionarAutomaticamente}>
          <Wand2 size={16} /> Seleccionar los más cercanos
        </button>
        <button type="button" onClick={guardar}>Guardar selección ({seleccionados.length})</button>
      </div>

      {error && <p className="mensaje-error">{error}</p>}
      {mensaje && <p className="mensaje-ok">{mensaje}</p>}

      <div className="pestanas">
        {[['D', 'Disponibles (D)'], ['S', 'Seleccionados (S)'], ['N', 'No disponibles (N)'], ['U', 'Todos (U)']].map(([clave, texto]) => (
          <button key={clave} type="button" className={'paso' + (filtro === clave ? ' paso-activo' : '')} onClick={() => setFiltro(clave)}>
            {texto}
          </button>
        ))}
      </div>

      <table>
        <thead>
          <tr><th></th><th>Conductor</th><th>Edad</th><th>Licencia</th><th>Desplaz. al patio más cercano</th><th>Pertenece a</th></tr>
        </thead>
        <tbody>
          {visibles.length === 0 && <tr><td colSpan="6" className="sin-datos">No hay conductores en este conjunto</td></tr>}
          {visibles.map((c) => (
            <tr key={c.id} className={seleccionados.includes(c.id) ? 'fila-activa' : ''}>
              <td>
                <input
                  type="checkbox"
                  aria-label={'Seleccionar a ' + c.nombre_completo}
                  disabled={!c.disponible}
                  checked={seleccionados.includes(c.id)}
                  onChange={() => cambiarSeleccion(c.id)}
                />
              </td>
              <td><strong>{c.nombre_completo}</strong><small className="dato"> · {c.numero_documento}</small></td>
              <td className="dato">{c.edad}</td>
              <td className="dato">{c.licencia_categoria}</td>
              <td className="dato">{c.desplazamiento_cuadro ?? c.tiempo_desplazamiento} min</td>
              <td>
                <div className="lista-chips">
                  {conjuntosDe(c).map((s) => (
                    <span key={s} className={'chip-conjunto ' + (['D', 'S', 'A'].includes(s) ? 'chip-conjunto-d' : 'chip-conjunto-n')}>{s}</span>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
