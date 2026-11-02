/**
 * Gráfica de líneas de la optimización (SVG hecho a mano, sin librerías).
 *
 *  - Línea azul oscuro: mejor costo encontrado hasta esa iteración (siempre baja o se mantiene).
 *  - Línea azul claro:  costo de la solución que se está explorando en esa iteración.
 *  - Puntos:            soluciones guardadas; al hacer clic se ven en detalle.
 *  - Al pasar el mouse aparece una línea vertical con los valores de esa iteración.
 *
 * Props:
 *  - iteraciones:        [{ numero, costo_actual, mejor_costo }]
 *  - soluciones:         [{ id, iteracion, costo }]
 *  - totalIteraciones:   iteraciones pedidas (para que el eje X no "salte" mientras avanza)
 *  - solucionVista:      id de la solución que se está viendo
 *  - alElegirSolucion:   función que recibe el id de la solución clicada
 */
import { useRef, useState } from 'react';

// Tamaño del dibujo (el SVG se adapta al ancho de la pantalla manteniendo esta proporción)
const ANCHO = 1100;
const ALTO = 300;
const MARGEN = { arriba: 16, derecha: 20, abajo: 36, izquierda: 72 };

const COLOR_MEJOR = '#1347C2';   // route-700
const COLOR_ACTUAL = '#5B9BFF';  // route-400

function formatear(valor) {
  return Math.round(Number(valor)).toLocaleString('es-CO');
}

export default function GraficoIteraciones({ iteraciones, soluciones, totalIteraciones, solucionVista, alElegirSolucion }) {
  const contenedor = useRef(null);
  const [puntero, setPuntero] = useState(null); // iteración bajo el mouse

  // Si hay muchísimas iteraciones, se toma una de cada "paso" para que el dibujo sea liviano
  const paso = Math.max(1, Math.ceil(iteraciones.length / 800));
  const puntos = iteraciones.filter((_, i) => i % paso === 0 || i === iteraciones.length - 1);

  if (puntos.length === 0) {
    return <p className="texto-suave">La gráfica aparecerá cuando empiece la optimización.</p>;
  }

  // Escalas: convierten iteración y costo en coordenadas de pantalla
  const anchoGrafica = ANCHO - MARGEN.izquierda - MARGEN.derecha;
  const altoGrafica = ALTO - MARGEN.arriba - MARGEN.abajo;
  const maxX = Math.max(totalIteraciones || 0, puntos[puntos.length - 1].numero, 1);

  // El eje Y se ajusta a la línea del MEJOR costo (lo importante es ver cuánto mejora).
  // Los picos de exploración que se salen por arriba se recortan en el borde;
  // su valor real se ve en el tooltip.
  const mejores = puntos.map((p) => Number(p.mejor_costo));
  soluciones.forEach((s) => mejores.push(Number(s.costo)));
  const menorMejor = Math.min(...mejores);
  const mayorMejor = Math.max(...mejores);
  const rango = mayorMejor - menorMejor || mayorMejor * 0.05 || 1;
  const minY = menorMejor - rango * 0.15;
  const maxY = mayorMejor + rango * 0.6;

  const x = (numero) => MARGEN.izquierda + (numero / maxX) * anchoGrafica;
  const y = (costo) => MARGEN.arriba + (1 - (Number(costo) - minY) / (maxY - minY)) * altoGrafica;

  const lineaActual = puntos.map((p) => `${x(p.numero)},${y(p.costo_actual)}`).join(' ');
  const lineaMejor = puntos.map((p) => `${x(p.numero)},${y(p.mejor_costo)}`).join(' ');

  // 4 líneas guía horizontales y 5 marcas en el eje X
  const guiasY = [0, 1, 2, 3, 4].map((i) => minY + ((maxY - minY) * i) / 4);
  const marcasX = [0, 1, 2, 3, 4].map((i) => Math.round((maxX * i) / 4));

  // Línea vertical que sigue al mouse: busca la iteración más cercana
  function moverPuntero(evento) {
    const caja = contenedor.current.getBoundingClientRect();
    const posicionX = ((evento.clientX - caja.left) / caja.width) * ANCHO;
    const numero = ((posicionX - MARGEN.izquierda) / anchoGrafica) * maxX;
    let cercano = puntos[0];
    for (const p of puntos) {
      if (Math.abs(p.numero - numero) < Math.abs(cercano.numero - numero)) cercano = p;
    }
    setPuntero(cercano);
  }

  return (
    <div className="grafico">
      {/* Leyenda: la línea de color identifica cada serie */}
      <div className="grafico-leyenda">
        <span><i style={{ background: COLOR_MEJOR }} /> Mejor costo encontrado</span>
        <span><i style={{ background: COLOR_ACTUAL }} /> Costo de la iteración</span>
        <span><b className="grafico-punto-leyenda" /> Solución guardada (clic para ver)</span>
      </div>

      <div className="grafico-area" ref={contenedor}>
        <svg
          viewBox={`0 0 ${ANCHO} ${ALTO}`}
          role="img"
          aria-label="Costo por iteración de la optimización"
          onMouseMove={moverPuntero}
          onMouseLeave={() => setPuntero(null)}
        >
          {/* Líneas guía y eje Y */}
          {guiasY.map((valor) => (
            <g key={valor}>
              <line x1={MARGEN.izquierda} x2={ANCHO - MARGEN.derecha} y1={y(valor)} y2={y(valor)} className="grafico-guia" />
              <text x={MARGEN.izquierda - 8} y={y(valor) + 4} textAnchor="end" className="grafico-texto">{formatear(valor)}</text>
            </g>
          ))}

          {/* Eje X */}
          {marcasX.map((numero) => (
            <text key={numero} x={x(numero)} y={ALTO - 14} textAnchor="middle" className="grafico-texto">{numero}</text>
          ))}
          <text x={MARGEN.izquierda + anchoGrafica / 2} y={ALTO - 1} textAnchor="middle" className="grafico-texto">Iteración</text>

          {/* Área de dibujo: lo que se salga de aquí se recorta */}
          <defs>
            <clipPath id="area-grafica">
              <rect x={MARGEN.izquierda} y={MARGEN.arriba} width={anchoGrafica} height={altoGrafica} />
            </clipPath>
          </defs>

          {/* Series */}
          <g clipPath="url(#area-grafica)">
            <polyline points={lineaActual} fill="none" stroke={COLOR_ACTUAL} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            <polyline points={lineaMejor} fill="none" stroke={COLOR_MEJOR} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          </g>

          {/* Línea vertical del puntero */}
          {puntero && (
            <line x1={x(puntero.numero)} x2={x(puntero.numero)} y1={MARGEN.arriba} y2={ALTO - MARGEN.abajo} className="grafico-cruz" />
          )}

          {/* Soluciones guardadas: punto visible + área de clic más grande */}
          {soluciones.map((s) => {
            const vista = s.id === solucionVista;
            return (
              <g
                key={s.id}
                className="grafico-solucion"
                tabIndex={0}
                role="button"
                aria-label={`Solución de la iteración ${s.iteracion}, costo ${formatear(s.costo)}`}
                onClick={() => alElegirSolucion(s.id)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') alElegirSolucion(s.id); }}
              >
                <circle cx={x(s.iteracion)} cy={y(s.costo)} r="12" fill="transparent" />
                <circle
                  cx={x(s.iteracion)}
                  cy={y(s.costo)}
                  r={vista ? 7 : 5}
                  fill={COLOR_MEJOR}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                {vista && <circle cx={x(s.iteracion)} cy={y(s.costo)} r="10" fill="none" stroke={COLOR_MEJOR} strokeWidth="1.5" />}
              </g>
            );
          })}
        </svg>

        {/* Tooltip: el valor es lo destacado, el nombre de la serie va en segundo plano */}
        {puntero && (
          <div
            className="grafico-tooltip"
            style={{ left: `${(x(puntero.numero) / ANCHO) * 100}%` }}
          >
            <div className="grafico-tooltip-titulo">Iteración {puntero.numero}</div>
            <div><i style={{ background: COLOR_MEJOR }} /><strong>{formatear(puntero.mejor_costo)}</strong> mejor costo</div>
            <div><i style={{ background: COLOR_ACTUAL }} /><strong>{formatear(puntero.costo_actual)}</strong> costo iteración</div>
          </div>
        )}
      </div>
    </div>
  );
}
