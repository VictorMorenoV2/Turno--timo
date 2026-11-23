/**
 * Diagrama de Gantt por conductor (SVG hecho a mano).
 *
 *  - Eje X: horas del día.
 *  - Eje Y: un conductor por fila.
 *  - Barra azul: tramo de trabajo (alistamiento + vacío + viajes + vacío), con el número de bus.
 *  - Barra gris delgada: desplazamiento de la casa al patio y de regreso.
 *  - El espacio entre dos tramos de la misma fila es su descanso (turno partido).
 *
 * Props: detalle = detalle de la programación (lo arma services/programadorConductores.js)
 */
import { useRef, useState } from 'react';
import { aHora, duracion } from '../../utils/tiempo.js';

const ANCHO = 1100;
const ETIQUETAS = 260;
const MARGEN_DERECHO = 16;
const ALTO_EJE = 30;
const ALTO_FILA = 28;
const ALTO_TRAMO = 16;
const ALTO_DESPLAZAMIENTO = 6;

const COLOR_TRAMO = '#2F6BFF';         // route-500
const COLOR_DESPLAZAMIENTO = '#ACB0B6'; // ink-300

function acortar(texto, maximo) {
  return texto.length > maximo ? texto.slice(0, maximo - 1) + '…' : texto;
}

export default function GanttConductores({ detalle }) {
  const contenedor = useRef(null);
  const [tooltip, setTooltip] = useState(null);
  const conductores = detalle.conductores;

  if (conductores.length === 0) {
    return <p className="aviso">Ningún conductor recibió tramos. Revise las reglas o seleccione más conductores.</p>;
  }

  const tramoPorId = {};
  detalle.tramos.forEach((t) => { tramoPorId[t.id] = t; });

  // Rango de horas: desde la salida de casa del primero hasta la llegada a casa del último
  const inicioDia = Math.floor(Math.min(...conductores.map((c) => c.inicio - c.desplazamiento)) / 60) * 60;
  const finDia = Math.ceil(Math.max(...conductores.map((c) => c.fin + c.desplazamiento)) / 60) * 60;
  const pasoHoras = finDia - inicioDia > 18 * 60 ? 2 : 1;
  const anchoTiempo = ANCHO - ETIQUETAS - MARGEN_DERECHO;
  const x = (minutos) => ETIQUETAS + ((minutos - inicioDia) / (finDia - inicioDia)) * anchoTiempo;
  const altoTotal = ALTO_EJE + conductores.length * ALTO_FILA + 6;

  const horas = [];
  for (let m = inicioDia; m <= finDia; m += pasoHoras * 60) horas.push(m);

  function mostrarTooltip(evento, titulo, lineas, destacado) {
    const caja = contenedor.current.getBoundingClientRect();
    setTooltip({ x: evento.clientX - caja.left, y: evento.clientY - caja.top + contenedor.current.scrollTop, titulo, lineas, destacado });
  }

  return (
    <div className="gantt">
      <div className="grafico-leyenda">
        <span><b className="gantt-clave" style={{ background: COLOR_TRAMO }} /> Tramo de trabajo (bus)</span>
        <span><b className="gantt-clave gantt-clave-vacio" style={{ background: COLOR_DESPLAZAMIENTO }} /> Desplazamiento casa ↔ patio</span>
        <span>El espacio entre dos tramos es el descanso</span>
      </div>

      <div className="gantt-area" ref={contenedor} onMouseLeave={() => setTooltip(null)}>
        <svg viewBox={`0 0 ${ANCHO} ${altoTotal}`} role="img" aria-label="Diagrama de Gantt de los turnos de cada conductor">
          {conductores.map((c, i) => (i % 2 === 0
            ? <rect key={'fondo-' + c.id} x={0} y={ALTO_EJE + i * ALTO_FILA} width={ANCHO} height={ALTO_FILA} className="gantt-fila-par" />
            : null))}

          {horas.map((m) => (
            <g key={m}>
              <line x1={x(m)} x2={x(m)} y1={ALTO_EJE - 6} y2={altoTotal} className="grafico-guia" />
              <text x={x(m)} y={ALTO_EJE - 12} textAnchor="middle" className="grafico-texto">{aHora(m)}</text>
            </g>
          ))}

          {conductores.map((c, i) => {
            const y = ALTO_EJE + i * ALTO_FILA;
            const centro = y + ALTO_FILA / 2;
            const tramos = c.tramos.map((id) => tramoPorId[id]);
            return (
              <g key={c.id}>
                <text x={10} y={centro + 4} className="gantt-bus-texto">
                  {acortar(c.nombre, 24)}
                  <title>{c.nombre}</title>
                </text>
                <text x={176} y={centro + 4} className="grafico-texto">{duracion(c.trabajo)}</text>

                {/* Desplazamiento de la casa al patio y de regreso */}
                <rect x={x(c.inicio - c.desplazamiento)} y={centro - ALTO_DESPLAZAMIENTO / 2}
                  width={Math.max(1, x(c.inicio) - x(c.inicio - c.desplazamiento) - 2)} height={ALTO_DESPLAZAMIENTO} rx={2}
                  fill={COLOR_DESPLAZAMIENTO}
                  onMouseMove={(e) => mostrarTooltip(e, c.nombre, [`De la casa a ${c.patio}`], `${c.desplazamiento} min`)} />
                <rect x={x(c.fin) + 2} y={centro - ALTO_DESPLAZAMIENTO / 2}
                  width={Math.max(1, x(c.fin + c.desplazamiento) - x(c.fin) - 2)} height={ALTO_DESPLAZAMIENTO} rx={2}
                  fill={COLOR_DESPLAZAMIENTO}
                  onMouseMove={(e) => mostrarTooltip(e, c.nombre, [`De ${c.patio} a la casa`], `${c.desplazamiento} min`)} />

                {/* Tramos de trabajo */}
                {tramos.map((t) => {
                  const ancho = Math.max(1, x(t.fin) - x(t.inicio) - 2);
                  return (
                    <g key={t.id} className="gantt-viaje"
                      onMouseMove={(e) => mostrarTooltip(e, `${c.nombre} · Bus #${t.bus}`, [
                        `Servicio ${t.trayecto} · ${t.patio}`,
                        `Tramo ${t.tramoBus} del bus: ${aHora(t.inicio)} - ${aHora(t.fin)} · ${t.viajes.length} viajes`,
                        `Conducción continua máxima: ${t.conduccion} min`,
                      ], `Trabajo: ${duracion(t.trabajo)}`)}>
                      <rect x={x(t.inicio)} y={y} width={Math.max(2, x(t.fin) - x(t.inicio))} height={ALTO_FILA} fill="transparent" />
                      <rect x={x(t.inicio) + 1} y={centro - ALTO_TRAMO / 2} width={ancho} height={ALTO_TRAMO} rx={3} fill={COLOR_TRAMO} />
                      {ancho > 46 && (
                        <text x={x(t.inicio) + 1 + ancho / 2} y={centro + 4} textAnchor="middle" className="gantt-texto-barra">Bus #{t.bus}</text>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>

        {tooltip && (
          <div className="gantt-tooltip" style={{ left: tooltip.x + 14, top: tooltip.y + 14 }}>
            <div className="grafico-tooltip-titulo">{tooltip.titulo}</div>
            {tooltip.lineas.map((linea) => <div key={linea}>{linea}</div>)}
            <div><strong>{tooltip.destacado}</strong></div>
          </div>
        )}
      </div>
      <p className="ayuda">La misma información está en la tabla "Conductores asignados" de abajo.</p>
    </div>
  );
}
