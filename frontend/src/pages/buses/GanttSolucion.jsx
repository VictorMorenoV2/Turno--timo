/**
 * Diagrama de Gantt de una solución (SVG hecho a mano, sin librerías).
 *
 *  - Eje X: línea de tiempo del día (horas).
 *  - Eje Y: los servicios (trayectos) y, dentro de cada uno, una fila por bus.
 *  - Barra azul:  viaje con pasajeros (salida → llegada).
 *  - Barra gris delgada: recorrido en vacío del patio al trayecto (antes del primer viaje)
 *    y de regreso al patio (después del último viaje).
 *  - Al pasar el mouse sobre una barra se muestra el detalle del viaje.
 *
 * Los datos vienen del "detalle" de la solución (lo arma services/optimizador.js).
 *
 * Props opcionales (los usan Programación de Conductores y el Mini FMS):
 *  - conductorDeViaje(busNumero, textoViaje): devuelve el nombre del conductor o null.
 *    Si se envía, los viajes sin conductor se pintan en ámbar.
 *  - hora: minutos del día; dibuja una línea vertical con la hora actual de la simulación.
 *  - textoAyuda: texto debajo del diagrama.
 */
import { useRef, useState } from 'react';

const ANCHO = 1100;          // ancho del dibujo (el SVG se adapta al ancho de la pantalla)
const ETIQUETAS = 250;       // espacio a la izquierda para los nombres de las filas
const MARGEN_DERECHO = 16;
const ALTO_EJE = 30;         // franja superior con las horas
const ALTO_SERVICIO = 30;    // fila de título de cada servicio
const ALTO_BUS = 26;         // fila de cada bus
const ALTO_VIAJE = 14;       // grosor de la barra de viaje
const ALTO_VACIO = 6;        // grosor de la barra de recorrido en vacío

const COLOR_VIAJE = '#2F6BFF';        // route-500
const COLOR_VACIO = '#ACB0B6';        // ink-300
const COLOR_SIN_CONDUCTOR = '#F5B544'; // ámbar (aviso): viaje sin conductor
const BORDE_SIN_CONDUCTOR = '#B7791F';

// "05:30" -> 330 minutos
function aMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

// Corta un texto largo para que no se monte sobre las barras: "PRUEBA Patio Norte" -> "PRUEBA Patio No…"
function acortar(texto, maximo) {
  return texto.length > maximo ? texto.slice(0, maximo - 1) + '…' : texto;
}

// 330 -> "05:30"
function aHora(minutos) {
  const total = ((Math.round(minutos) % 1440) + 1440) % 1440;
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}

export default function GanttSolucion({ detalle, conductorDeViaje, hora, textoAyuda }) {
  const contenedor = useRef(null);
  const [tooltip, setTooltip] = useState(null);
  const conConductores = typeof conductorDeViaje === 'function';

  // 1. Preparar los buses con sus viajes en minutos, agrupados por servicio (trayecto)
  const servicios = detalle.trayectos.map((t) => ({ nombre: t.nombre, viajes: t.viajes, buses: [] }));
  for (const bus of detalle.buses) {
    const viajes = bus.viajes.map((texto) => {
      const [salida, llegada] = texto.split('-');
      let fin = aMinutos(llegada);
      const inicio = aMinutos(salida);
      if (fin < inicio) fin += 1440; // el viaje termina después de medianoche
      return { texto, inicio, fin };
    });
    const vacio = bus.minutosVacio / 2; // la mitad es la ida al trayecto y la otra mitad el regreso
    const servicio = servicios.find((s) => s.nombre === bus.trayecto);
    if (servicio) servicio.buses.push({ ...bus, viajesMin: viajes, vacio });
  }

  // 2. Rango de tiempo del diagrama (redondeado a horas completas)
  let minimo = Infinity;
  let maximo = -Infinity;
  for (const s of servicios) {
    for (const b of s.buses) {
      minimo = Math.min(minimo, b.viajesMin[0].inicio - b.vacio);
      maximo = Math.max(maximo, b.viajesMin[b.viajesMin.length - 1].fin + b.vacio);
    }
  }
  if (minimo === Infinity) {
    return <p className="texto-suave">La solución no tiene viajes para mostrar.</p>;
  }
  const inicioDia = Math.floor(minimo / 60) * 60;
  const finDia = Math.ceil(maximo / 60) * 60;
  const pasoHoras = finDia - inicioDia > 18 * 60 ? 2 : 1;

  const anchoTiempo = ANCHO - ETIQUETAS - MARGEN_DERECHO;
  const x = (minutos) => ETIQUETAS + ((minutos - inicioDia) / (finDia - inicioDia)) * anchoTiempo;

  // 3. Posición vertical de cada fila
  const filas = [];
  let y = ALTO_EJE;
  for (const s of servicios) {
    filas.push({ tipo: 'servicio', y, servicio: s });
    y += ALTO_SERVICIO;
    s.buses.forEach((bus, indice) => {
      filas.push({ tipo: 'bus', y, bus, par: indice % 2 === 0 });
      y += ALTO_BUS;
    });
  }
  const altoTotal = y + 6;

  const horas = [];
  for (let m = inicioDia; m <= finDia; m += pasoHoras * 60) horas.push(m);

  // El tooltip recibe: título, líneas de texto y un valor destacado
  function mostrarTooltip(evento, titulo, lineas, destacado) {
    const caja = contenedor.current.getBoundingClientRect();
    setTooltip({
      x: evento.clientX - caja.left,
      y: evento.clientY - caja.top + contenedor.current.scrollTop,
      titulo,
      lineas,
      destacado,
    });
  }

  const horaVisible = hora !== undefined && hora !== null && hora >= inicioDia && hora <= finDia;

  return (
    <div className="gantt">
      <div className="grafico-leyenda">
        <span><b className="gantt-clave" style={{ background: COLOR_VIAJE }} /> Viaje{conConductores ? ' con conductor' : ' con pasajeros'}</span>
        {conConductores && (
          <span>
            <b className="gantt-clave" style={{ background: COLOR_SIN_CONDUCTOR, outline: '1px solid ' + BORDE_SIN_CONDUCTOR }} /> ⚠ Viaje sin conductor
          </span>
        )}
        <span><b className="gantt-clave gantt-clave-vacio" style={{ background: COLOR_VACIO }} /> Recorrido en vacío (patio ↔ trayecto)</span>
        {horaVisible && <span><b className="gantt-clave gantt-clave-hora" /> Hora de la simulación</span>}
      </div>

      <div className="gantt-area" ref={contenedor} onMouseLeave={() => setTooltip(null)}>
        <svg viewBox={`0 0 ${ANCHO} ${altoTotal}`} role="img" aria-label="Diagrama de Gantt de los viajes de cada bus por servicio">
          {/* Fondo de las filas de buses (alternado para leer mejor) */}
          {filas.filter((f) => f.tipo === 'bus' && f.par).map((f) => (
            <rect key={'fondo-' + f.bus.numero} x={0} y={f.y} width={ANCHO} height={ALTO_BUS} className="gantt-fila-par" />
          ))}

          {/* Líneas verticales de cada hora y sus etiquetas */}
          {horas.map((m) => (
            <g key={m}>
              <line x1={x(m)} x2={x(m)} y1={ALTO_EJE - 6} y2={altoTotal} className="grafico-guia" />
              <text x={x(m)} y={ALTO_EJE - 12} textAnchor="middle" className="grafico-texto">{aHora(m)}</text>
            </g>
          ))}

          {filas.map((fila) => {
            if (fila.tipo === 'servicio') {
              const s = fila.servicio;
              return (
                <g key={'servicio-' + s.nombre}>
                  <rect x={0} y={fila.y} width={ANCHO} height={ALTO_SERVICIO} className="gantt-servicio" />
                  <text x={10} y={fila.y + 19} className="gantt-servicio-texto">
                    Servicio: {s.nombre}
                  </text>
                  <text x={ANCHO - MARGEN_DERECHO} y={fila.y + 19} textAnchor="end" className="grafico-texto">
                    {s.buses.length} buses · {s.viajes} viajes
                  </text>
                </g>
              );
            }

            const bus = fila.bus;
            const centro = fila.y + ALTO_BUS / 2;
            const primera = bus.viajesMin[0];
            const ultima = bus.viajesMin[bus.viajesMin.length - 1];
            return (
              <g key={'bus-' + bus.numero}>
                {/* Nombre de la fila: bus y patio */}
                <text x={10} y={centro + 4} className="gantt-bus-texto">Bus #{bus.numero}</text>
                <text x={78} y={centro + 4} className="grafico-texto">
                  {acortar(bus.patio, 16)} · {bus.viajes.length} viajes
                  <title>{bus.patio}</title>
                </text>

                {/* Vacío: del patio al trayecto y de regreso */}
                {bus.vacio > 0 && (
                  <>
                    <rect
                      x={x(primera.inicio - bus.vacio)} y={centro - ALTO_VACIO / 2}
                      width={Math.max(1, x(primera.inicio) - x(primera.inicio - bus.vacio) - 2)} height={ALTO_VACIO}
                      rx={2} fill={COLOR_VACIO}
                      onMouseMove={(e) => mostrarTooltip(e, `Bus #${bus.numero} · ${bus.patio}`,
                        [`Vacío hacia el trayecto: ${aHora(primera.inicio - bus.vacio)} - ${aHora(primera.inicio)}`],
                        `${bus.vacio} min`)}
                    />
                    <rect
                      x={x(ultima.fin) + 2} y={centro - ALTO_VACIO / 2}
                      width={Math.max(1, x(ultima.fin + bus.vacio) - x(ultima.fin) - 2)} height={ALTO_VACIO}
                      rx={2} fill={COLOR_VACIO}
                      onMouseMove={(e) => mostrarTooltip(e, `Bus #${bus.numero} · ${bus.patio}`,
                        [`Regreso al patio: ${aHora(ultima.fin)} - ${aHora(ultima.fin + bus.vacio)}`],
                        `${bus.vacio} min`)}
                    />
                  </>
                )}

                {/* Viajes con pasajeros: se deja 2 px de separación entre viajes seguidos */}
                {bus.viajesMin.map((v, i) => {
                  const conductor = conConductores ? conductorDeViaje(bus.numero, v.texto) : undefined;
                  const sinConductor = conConductores && !conductor;
                  const lineas = [`Viaje ${i + 1} de ${bus.viajesMin.length}: ${aHora(v.inicio)} - ${aHora(v.fin)}`];
                  if (conConductores) lineas.push(sinConductor ? '⚠ Sin conductor asignado' : 'Conductor: ' + conductor);
                  return (
                    <g
                      key={i}
                      className="gantt-viaje"
                      onMouseMove={(e) => mostrarTooltip(e, `Bus #${bus.numero} · Servicio ${bus.trayecto}`, lineas, `${v.fin - v.inicio} min`)}
                    >
                      {/* Área invisible más grande para que sea fácil pasar el mouse */}
                      <rect x={x(v.inicio)} y={fila.y} width={Math.max(2, x(v.fin) - x(v.inicio))} height={ALTO_BUS} fill="transparent" />
                      <rect
                        x={x(v.inicio) + 1} y={centro - ALTO_VIAJE / 2}
                        width={Math.max(1, x(v.fin) - x(v.inicio) - 2)} height={ALTO_VIAJE}
                        rx={3}
                        fill={sinConductor ? COLOR_SIN_CONDUCTOR : COLOR_VIAJE}
                        stroke={sinConductor ? BORDE_SIN_CONDUCTOR : 'none'}
                        strokeWidth={sinConductor ? 1 : 0}
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Línea de la hora actual de la simulación (Mini FMS) */}
          {horaVisible && (
            <g className="gantt-hora">
              <line x1={x(hora)} x2={x(hora)} y1={ALTO_EJE - 4} y2={altoTotal} />
              <rect x={x(hora) - 24} y={2} width={48} height={16} rx={4} />
              <text x={x(hora)} y={14} textAnchor="middle">{aHora(hora)}</text>
            </g>
          )}
        </svg>

        {tooltip && (
          <div className="gantt-tooltip" style={{ left: tooltip.x + 14, top: tooltip.y + 14 }}>
            <div className="grafico-tooltip-titulo">{tooltip.titulo}</div>
            {tooltip.lineas.map((linea) => <div key={linea}>{linea}</div>)}
            <div><strong>{tooltip.destacado}</strong></div>
          </div>
        )}
      </div>
      <p className="ayuda">
        {textoAyuda || 'La misma información está en la tabla "Ver la programación de los buses" de abajo.'}
      </p>
    </div>
  );
}
