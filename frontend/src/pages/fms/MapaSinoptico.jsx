/**
 * Mapa sinóptico: un esquema de cada ruta (no es un mapa geográfico), como los de las líneas de metro.
 *
 *   [Patios] - - vacío - - [Cabecera] ======== ida ========> [Destino]
 *                                      <====== regreso =======
 *
 * Cada bus se dibuja como un círculo con su número en el punto de la ruta donde está a la hora de la simulación:
 *  - En ruta: avanza por la línea de ida (primera mitad del viaje) y luego por la de regreso.
 *  - En cabecera: esperando su siguiente viaje.
 *  - En vacío: sobre la línea punteada entre el patio y la cabecera.
 *  - En patio: se cuenta dentro del cuadro del patio.
 * Azul = con conductor; ámbar = sin conductor.
 *
 * Props:
 *  - buses: buses preparados (prepararBuses) de toda la solución
 *  - trayectos: detalle.trayectos
 *  - hora: minutos del día
 *  - conductorDeBus(bus, estado): nombre del conductor o null
 */
import { ESTADOS, estadoBus, extremosRuta } from './estadoBuses.js';
import { aHora } from '../../utils/tiempo.js';

const ANCHO = 1100;
const ALTO = 176;
const PATIO_X = 16;
const PATIO_ANCHO = 190;
const ORIGEN_X = 300;     // estación de la cabecera
const DESTINO_X = 1050;   // estación del otro extremo
const Y_IDA = 76;
const Y_REGRESO = 124;
const Y_CENTRO = 100;

const COLOR_CON = '#2F6BFF';
const COLOR_SIN = '#F5B544';

export default function MapaSinoptico({ buses, trayectos, hora, conductorDeBus }) {
  return (
    <div className="mapa-sinoptico">
      <div className="grafico-leyenda">
        <span><b className="punto-bus" style={{ background: COLOR_CON }} /> Bus con conductor</span>
        <span><b className="punto-bus" style={{ background: COLOR_SIN }} /> ⚠ Bus sin conductor</span>
        <span>Línea superior: ida · línea inferior: regreso · punteada: recorrido en vacío</span>
      </div>
      {trayectos.map((t) => (
        <RutaSinoptica
          key={t.nombre}
          trayecto={t}
          buses={buses.filter((b) => b.trayecto === t.nombre)}
          hora={hora}
          conductorDeBus={conductorDeBus}
        />
      ))}
    </div>
  );
}

function RutaSinoptica({ trayecto, buses, hora, conductorDeBus }) {
  const [origen, destino] = extremosRuta(trayecto.nombre);
  const inicioLinea = ORIGEN_X + 16;
  const finLinea = DESTINO_X - 16;
  const finConector = ORIGEN_X - 16;
  const inicioConector = PATIO_X + PATIO_ANCHO;

  // Estado y posición de cada bus
  const marcadores = [];
  const enPatio = {};
  let enCabecera = 0;
  let enRuta = 0;
  for (const bus of buses) {
    const estado = estadoBus(bus, hora);
    if (estado.codigo === 'PATIO') {
      enPatio[bus.patio] = (enPatio[bus.patio] || 0) + 1;
      continue;
    }
    let x;
    let y;
    if (estado.codigo === 'RUTA') {
      enRuta += 1;
      if (estado.progreso < 0.5) {
        x = inicioLinea + (finLinea - inicioLinea) * (estado.progreso / 0.5);
        y = Y_IDA;
      } else {
        x = finLinea - (finLinea - inicioLinea) * ((estado.progreso - 0.5) / 0.5);
        y = Y_REGRESO;
      }
    } else if (estado.codigo === 'CABECERA') {
      x = inicioLinea + 22 + enCabecera * 25;
      y = Y_CENTRO;
      enCabecera += 1;
    } else if (estado.codigo === 'VACIO_IDA') {
      x = inicioConector + (finConector - inicioConector) * Math.min(1, estado.progreso);
      y = Y_CENTRO;
    } else {
      x = finConector - (finConector - inicioConector) * Math.min(1, estado.progreso);
      y = Y_CENTRO;
    }
    const conductor = conductorDeBus(bus, estado);
    marcadores.push({ bus, estado, x, y, conductor });
  }

  const patios = [...new Set(buses.map((b) => b.patio))];

  return (
    <svg className="ruta-sinoptica" viewBox={`0 0 ${ANCHO} ${ALTO}`} role="img"
      aria-label={`Ruta ${trayecto.nombre}: ${enRuta} buses en ruta, ${enCabecera} en cabecera`}>
      <text x={PATIO_X} y={24} className="sinoptico-titulo">Ruta {trayecto.nombre}</text>
      <text x={ANCHO - 16} y={24} textAnchor="end" className="grafico-texto">
        {buses.length} buses · {enRuta} en ruta · {enCabecera} en cabecera
      </text>

      {/* Cuadro de patios: nombre del patio a la izquierda y cantidad de buses a la derecha */}
      <rect x={PATIO_X} y={50} width={PATIO_ANCHO} height={100} rx={10} className="sinoptico-patio" />
      <text x={PATIO_X + 12} y={70} className="sinoptico-etiqueta">Buses en patio</text>
      {patios.map((p, i) => (
        <g key={p}>
          <title>{`${p}: ${enPatio[p] || 0} buses en patio`}</title>
          <text x={PATIO_X + 12} y={92 + i * 18} className="grafico-texto">
            {p.length > 18 ? p.slice(0, 17) + '…' : p}
          </text>
          <text x={PATIO_X + PATIO_ANCHO - 12} y={92 + i * 18} textAnchor="end" className="sinoptico-etiqueta">
            {enPatio[p] || 0}
          </text>
        </g>
      ))}

      {/* Conector del recorrido en vacío */}
      <line x1={inicioConector} y1={Y_CENTRO} x2={finConector} y2={Y_CENTRO} className="sinoptico-vacio" />
      <text x={(inicioConector + finConector) / 2} y={Y_CENTRO - 8} textAnchor="middle" className="grafico-texto">vacío</text>

      {/* Líneas de ida y regreso */}
      <line x1={inicioLinea} y1={Y_IDA} x2={finLinea} y2={Y_IDA} className="sinoptico-linea" />
      <line x1={inicioLinea} y1={Y_REGRESO} x2={finLinea} y2={Y_REGRESO} className="sinoptico-linea" />
      <text x={inicioLinea + 8} y={Y_IDA - 12} className="grafico-texto">Ida →</text>
      <text x={finLinea - 8} y={Y_REGRESO + 24} textAnchor="end" className="grafico-texto">← Regreso</text>

      {/* Estaciones de los extremos */}
      <rect x={ORIGEN_X - 14} y={Y_IDA - 18} width={28} height={Y_REGRESO - Y_IDA + 36} rx={14} className="sinoptico-estacion" />
      <rect x={DESTINO_X - 14} y={Y_IDA - 18} width={28} height={Y_REGRESO - Y_IDA + 36} rx={14} className="sinoptico-estacion" />
      <text x={ORIGEN_X} y={ALTO - 4} textAnchor="middle" className="sinoptico-etiqueta">{origen} (cabecera)</text>
      <text x={DESTINO_X} y={ALTO - 4} textAnchor="end" className="sinoptico-etiqueta">{destino}</text>

      {/* Buses */}
      {marcadores.map(({ bus, estado, x, y, conductor }) => (
        <g key={bus.numero} className="sinoptico-bus">
          <title>
            {`Bus #${bus.numero} · ${ESTADOS[estado.codigo]}`}
            {estado.viaje ? ` · viaje ${aHora(estado.viaje.inicio)}-${aHora(estado.viaje.fin)}` : ''}
            {conductor ? ` · Conductor: ${conductor}` : ' · ⚠ Sin conductor'}
          </title>
          <circle cx={x} cy={y} r={12} fill={conductor ? COLOR_CON : COLOR_SIN} />
          <text x={x} y={y + 4} textAnchor="middle" className={conductor ? 'sinoptico-numero' : 'sinoptico-numero sinoptico-numero-oscuro'}>
            {bus.numero}
          </text>
        </g>
      ))}
    </svg>
  );
}
