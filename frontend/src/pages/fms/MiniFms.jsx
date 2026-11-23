/**
 * Módulo 4: Mini FMS (Fleet Management System).
 *
 *  1. Lista las programaciones confirmadas: cuadros que ya tienen buses y conductores asignados.
 *  2. Al seleccionar una se muestra su operación a una hora del día (reloj de simulación):
 *     - Mapa sinóptico de cada ruta con la posición de los buses.
 *     - El diagrama de Gantt de la programación de buses, con la línea de la hora y los conductores.
 *     - El estado de cada bus y de su conductor.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, Pause, Play, RotateCcw } from 'lucide-react';
import Encabezado from '../../components/Encabezado.jsx';
import { peticion } from '../../api.js';
import { aHora, fechaInput, fechaMasDias, formatearFecha } from '../../utils/tiempo.js';
import GanttSolucion from '../buses/GanttSolucion.jsx';
import MapaSinoptico from './MapaSinoptico.jsx';
import { ESTADOS, estadoBus, prepararBuses } from './estadoBuses.js';

// Velocidades del reloj: minutos simulados por cada segundo real
const VELOCIDADES = [
  { valor: 1, texto: 'x60 (1 min por segundo)' },
  { valor: 5, texto: 'x300 (5 min por segundo)' },
  { valor: 15, texto: 'x900 (15 min por segundo)' },
];

export default function MiniFms() {
  const [parametrosUrl] = useSearchParams();
  const [programaciones, setProgramaciones] = useState([]);
  const [datos, setDatos] = useState(null); // { programacion, solucion, asignaciones }
  const [hora, setHora] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [velocidad, setVelocidad] = useState(5);
  const [error, setError] = useState('');

  useEffect(() => {
    peticion('GET', '/fms/programaciones')
      .then((lista) => {
        setProgramaciones(lista);
        const elegida = Number(parametrosUrl.get('programacion'));
        if (elegida) abrir(elegida);
      })
      .catch((err) => setError(err.message));
  }, []);

  async function abrir(id) {
    setError('');
    setReproduciendo(false);
    try {
      const respuesta = await peticion('GET', '/fms/programaciones/' + id);
      setDatos(respuesta);
      // Hora inicial: la hora actual si la operación es hoy; si no, las 07:00
      const buses = prepararBuses(respuesta.solucion.detalle);
      const r = rangoDe(buses);
      const ahora = new Date();
      const esHoy = fechaInput(respuesta.programacion.fecha_operacion) === fechaMasDias(0);
      const inicial = esHoy ? ahora.getHours() * 60 + ahora.getMinutes() : 7 * 60;
      setHora(Math.min(Math.max(inicial, r.inicio), r.fin));
    } catch (err) {
      setError(err.message);
    }
  }

  // Datos calculados una sola vez por programación
  const buses = useMemo(() => (datos ? prepararBuses(datos.solucion.detalle) : []), [datos]);
  const rango = useMemo(() => rangoDe(buses), [buses]);

  // Reloj de la simulación
  useEffect(() => {
    if (!reproduciendo) return undefined;
    const intervalo = setInterval(() => setHora((h) => Math.min(h + velocidad / 5, rango.fin)), 200);
    return () => clearInterval(intervalo);
  }, [reproduciendo, velocidad, rango.fin]);

  useEffect(() => {
    if (reproduciendo && hora >= rango.fin) setReproduciendo(false);
  }, [hora, reproduciendo, rango.fin]);

  if (!datos) {
    return (
      <div>
        <Encabezado />
        <main className="contenedor contenedor-ancho">
          <Link to="/" className="enlace-volver">← Volver al menú</Link>
          <p className="etiqueta-seccion">Módulo 4</p>
          <h2>Mini FMS</h2>
          <p className="texto-suave">Seleccione un cuadro con buses y conductores asignados para ver su operación.</p>
          {error && <p className="mensaje-error">{error}</p>}
          <div className="panel">
            <table>
              <thead>
                <tr><th>Cuadro</th><th>Fecha de operación</th><th>Servicios</th><th>Buses</th><th>Conductores</th><th>Viajes con conductor</th><th></th></tr>
              </thead>
              <tbody>
                {programaciones.length === 0 && (
                  <tr><td colSpan="7" className="sin-datos">No hay programaciones confirmadas. Confirme una en Programación de Conductores.</td></tr>
                )}
                {programaciones.map((g) => (
                  <tr key={g.id}>
                    <td><strong>{g.cuadro}</strong></td>
                    <td className="dato">{formatearFecha(g.fecha_operacion)}</td>
                    <td>{g.trayectos}</td>
                    <td className="dato">{g.total_buses}</td>
                    <td className="dato">{g.conductores_usados}</td>
                    <td className="dato">{Number(g.cobertura).toLocaleString('es-CO')} %</td>
                    <td className="acciones"><button className="boton-pequeno" onClick={() => abrir(g.id)}>Ver operación</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    );
  }

  const { programacion, solucion, asignaciones } = datos;
  const tramos = programacion.detalle.tramos;

  // Novedades de los conductores en la fecha (alerta)
  const novedadPorConductor = {};
  asignaciones.forEach((a) => { if (a.novedad) novedadPorConductor[a.conductor_id] = a.novedad; });

  // Conductor de cada viaje (para el Gantt)
  const conductorPorViaje = {};
  tramos.forEach((t) => t.viajes.forEach((v) => { conductorPorViaje[t.bus + '|' + v] = t.conductor; }));
  const conductorDeViaje = (bus, viaje) => conductorPorViaje[bus + '|' + viaje] || null;

  // Tramo (y conductor) del viaje que se muestra para el bus: el viaje actual o el siguiente.
  // Si el bus ya no tiene más viajes (regresando al patio), se busca el tramo por la hora.
  function tramoActual(bus, estado) {
    if (estado.viaje) return tramos.find((t) => t.bus === bus.numero && t.viajes.includes(estado.viaje.texto));
    return tramos.find((t) => t.bus === bus.numero && hora >= t.inicio && hora < t.fin);
  }
  const conductorDeBus = (bus, estado) => {
    const tramo = tramoActual(bus, estado);
    return tramo && tramo.conductor ? tramo.conductor : null;
  };

  // Indicadores a la hora actual
  const estados = buses.map((bus) => ({ bus, estado: estadoBus(bus, hora) }));
  const contar = (codigo) => estados.filter((e) => e.estado.codigo === codigo).length;
  const enTurno = new Set(tramos.filter((t) => t.conductorId && hora >= t.inicio && hora < t.fin).map((t) => t.conductorId)).size;
  const rutaSinConductor = estados.filter((e) => e.estado.codigo === 'RUTA' && !conductorDeBus(e.bus, e.estado)).length;
  const esHoy = fechaInput(programacion.fecha_operacion) === fechaMasDias(0);

  return (
    <div>
      <Encabezado />
      <main className="contenedor contenedor-ancho">
        <button type="button" className="boton-enlace" onClick={() => { setDatos(null); setReproduciendo(false); }}>
          ← Volver a la lista de operaciones
        </button>
        <p className="etiqueta-seccion">Mini FMS</p>
        <h2>{programacion.cuadro} · {formatearFecha(programacion.fecha_operacion)}</h2>
        <p className="texto-suave">
          {solucion.buses_usados} buses · {programacion.conductores_usados} conductores ·
          {' '}{Number(programacion.cobertura).toLocaleString('es-CO')} % de los viajes con conductor
        </p>

        {/* Reloj de la simulación */}
        <div className="panel reloj-fms">
          <div className="reloj-hora">
            <Clock size={20} />
            <strong className="dato">{aHora(hora)}</strong>
            <span className="texto-suave">hora de la simulación</span>
          </div>
          <input
            className="reloj-barra"
            type="range"
            min={rango.inicio}
            max={rango.fin}
            step={1}
            value={hora}
            aria-label="Hora de la simulación"
            onChange={(e) => setHora(Number(e.target.value))}
          />
          <div className="reloj-controles">
            <button type="button" onClick={() => setReproduciendo(!reproduciendo)}>
              {reproduciendo ? <><Pause size={16} /> Pausar</> : <><Play size={16} /> Reproducir</>}
            </button>
            <select value={velocidad} aria-label="Velocidad" onChange={(e) => setVelocidad(Number(e.target.value))}>
              {VELOCIDADES.map((v) => <option key={v.valor} value={v.valor}>{v.texto}</option>)}
            </select>
            <button type="button" className="boton-secundario" onClick={() => { setReproduciendo(false); setHora(rango.inicio); }}>
              <RotateCcw size={16} /> Inicio del día
            </button>
            {esHoy && (
              <button type="button" className="boton-secundario" onClick={() => { const a = new Date(); setHora(Math.min(Math.max(a.getHours() * 60 + a.getMinutes(), rango.inicio), rango.fin)); }}>
                Hora actual
              </button>
            )}
          </div>
        </div>

        <div className="tarjetas-resumen">
          <div><span>En ruta</span><strong className="dato">{contar('RUTA')}</strong></div>
          <div><span>En cabecera</span><strong className="dato">{contar('CABECERA')}</strong></div>
          <div><span>En vacío</span><strong className="dato">{contar('VACIO_IDA') + contar('VACIO_REGRESO')}</strong></div>
          <div><span>En patio</span><strong className="dato">{contar('PATIO')}</strong></div>
          <div><span>Conductores en turno</span><strong className="dato">{enTurno}</strong></div>
          <div><span>⚠ En ruta sin conductor</span><strong className="dato">{rutaSinConductor}</strong></div>
        </div>

        <div className="panel">
          <h3>Mapa sinóptico</h3>
          <MapaSinoptico buses={buses} trayectos={solucion.detalle.trayectos} hora={hora} conductorDeBus={conductorDeBus} />
        </div>

        <div className="panel">
          <h3>Diagrama de Gantt de la programación de buses</h3>
          <GanttSolucion
            detalle={solucion.detalle}
            conductorDeViaje={conductorDeViaje}
            hora={hora}
            textoAyuda="La línea oscura marca la hora de la simulación. El estado de cada bus está en la tabla de abajo."
          />
        </div>

        <div className="panel">
          <h3>Estado de los buses a las {aHora(hora)}</h3>
          <table>
            <thead><tr><th>Bus</th><th>Servicio</th><th>Patio</th><th>Estado</th><th>Viaje</th><th>Conductor</th></tr></thead>
            <tbody>
              {estados.sort((a, b) => a.bus.numero - b.bus.numero).map(({ bus, estado }) => {
                const tramo = tramoActual(bus, estado);
                const novedad = tramo && tramo.conductorId ? novedadPorConductor[tramo.conductorId] : null;
                // Ya terminó el día: el bus está en el patio y no tiene más viajes
                const terminoElDia = estado.codigo === 'PATIO' && !estado.viaje;
                return (
                  <tr key={bus.numero}>
                    <td className="dato">#{bus.numero}</td>
                    <td>{bus.trayecto}</td>
                    <td>{bus.patio}</td>
                    <td><span className={'estado estado-fms-' + estado.codigo.toLowerCase()}>{ESTADOS[estado.codigo]}</span></td>
                    <td className="dato">
                      {/* Si el bus no está en ruta, el viaje que se muestra es el siguiente */}
                      {estado.viaje && estado.codigo !== 'RUTA' && <span className="texto-suave">Próximo: </span>}
                      {estado.viaje ? `${aHora(estado.viaje.inicio)} - ${aHora(estado.viaje.fin)}` : '—'}
                      {estado.codigo === 'RUTA' && ` (${Math.round(estado.progreso * 100)} %)`}
                    </td>
                    <td>
                      {terminoElDia
                        ? '—'
                        : tramo && tramo.conductor
                          ? <>{tramo.conductor}{novedad && <span className="texto-alerta"> ⚠ con novedad: {novedad}</span>}</>
                          : <span className="texto-alerta">⚠ Sin conductor</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

// Desde la primera salida del patio hasta el último regreso (redondeado a horas)
function rangoDe(buses) {
  if (buses.length === 0) return { inicio: 0, fin: 1440 };
  const inicio = Math.min(...buses.map((b) => b.viajesMin[0].inicio - b.vacio));
  const fin = Math.max(...buses.map((b) => b.viajesMin[b.viajesMin.length - 1].fin + b.vacio));
  return { inicio: Math.floor(inicio / 60) * 60, fin: Math.ceil(fin / 60) * 60 };
}
