/**
 * Detalle de una solución: valores elegidos por el optimizador, uso de patios y buses.
 * Los datos vienen de la columna "detalle" (JSON) de la tabla soluciones.
 */
import GanttSolucion from './GanttSolucion.jsx';

function formatear(valor) {
  return Math.round(Number(valor)).toLocaleString('es-CO');
}

// Resalta el valor elegido cuando no es el óptimo
function Elegido({ valor, optimo }) {
  const distinto = Number(valor) !== Number(optimo);
  return <strong className={distinto ? 'valor-ajustado' : ''}>{valor} min</strong>;
}

export default function DetalleSolucion({ solucion }) {
  const d = solucion.detalle;

  return (
    <div className="detalle-solucion">
      <div className="tarjetas-resumen">
        <div><span>Costo total</span><strong className="dato">{formatear(solucion.costo)}</strong></div>
        <div><span>Buses usados</span><strong className="dato">{solucion.buses_usados}</strong></div>
        <div><span>Viajes programados</span><strong className="dato">{solucion.total_viajes}</strong></div>
        <div><span>Minutos en vacío</span><strong className="dato">{solucion.minutos_vacio}</strong></div>
      </div>

      {d.busesSinPatio > 0 && (
        <p className="aviso">
          Hay {d.busesSinPatio} buses que no caben en ningún patio. Aumente la capacidad de los patios o
          registre tiempos en vacío desde otros patios.
        </p>
      )}

      <h4 className="ventana-seccion">Diagrama de Gantt: viajes de cada bus por servicio</h4>
      <GanttSolucion detalle={d} />

      <h4 className="ventana-seccion">¿De dónde sale el costo?</h4>
      <table>
        <tbody>
          <tr><td>Buses usados</td><td className="dato">{formatear(d.costos.buses)}</td></tr>
          <tr><td>Minutos en vacío</td><td className="dato">{formatear(d.costos.vacio)}</td></tr>
          <tr><td>Frecuencias distintas a la óptima</td><td className="dato">{formatear(d.costos.desvioFrecuencia)}</td></tr>
          <tr><td>Tiempos de recorrido distintos al óptimo</td><td className="dato">{formatear(d.costos.desvioRecorrido)}</td></tr>
          <tr><td>Tiempos en vacío distintos al óptimo</td><td className="dato">{formatear(d.costos.desvioVacio)}</td></tr>
          {d.costos.busesSinPatio > 0 && <tr><td>Buses sin patio (penalización)</td><td className="dato">{formatear(d.costos.busesSinPatio)}</td></tr>}
        </tbody>
      </table>

      <h4 className="ventana-seccion">Frecuencias elegidas</h4>
      <table>
        <thead><tr><th>Trayecto</th><th>Franja</th><th>Mínima</th><th>Óptima</th><th>Máxima</th><th>Elegida</th></tr></thead>
        <tbody>
          {d.franjas.map((f, i) => (
            <tr key={i}>
              <td>{f.trayecto}</td>
              <td className="dato">{f.inicio} - {f.fin}</td>
              <td className="dato">{f.minima} min</td>
              <td className="dato">{f.optima} min</td>
              <td className="dato">{f.maxima} min</td>
              <td className="dato"><Elegido valor={f.elegida} optimo={f.optima} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h4 className="ventana-seccion">Tiempos de recorrido elegidos</h4>
      <table>
        <thead><tr><th>Trayecto</th><th>Mínimo</th><th>Óptimo</th><th>Máximo</th><th>Elegido</th><th>Viajes</th><th>Buses</th></tr></thead>
        <tbody>
          {d.trayectos.map((t, i) => (
            <tr key={i}>
              <td>{t.nombre}</td>
              <td className="dato">{t.minimo} min</td>
              <td className="dato">{t.optimo} min</td>
              <td className="dato">{t.maximo} min</td>
              <td className="dato"><Elegido valor={t.elegido} optimo={t.optimo} /></td>
              <td className="dato">{t.viajes}</td>
              <td className="dato">{t.buses}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h4 className="ventana-seccion">Uso de los patios</h4>
      <table>
        <thead><tr><th>Patio</th><th>Capacidad</th><th>Buses usados</th><th>Disponibles</th></tr></thead>
        <tbody>
          {d.patios.map((p, i) => (
            <tr key={i}>
              <td>{p.nombre}</td>
              <td className="dato">{p.capacidad}</td>
              <td className="dato">{p.usados}</td>
              <td className="dato">{p.capacidad - p.usados}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <details className="detalle-buses">
        <summary>Ver la programación de los {d.buses.length} buses</summary>
        <table>
          <thead><tr><th>Bus</th><th>Patio</th><th>Trayecto</th><th>Primera salida</th><th>Última llegada</th><th>Viajes</th></tr></thead>
          <tbody>
            {d.buses.map((b) => (
              <tr key={b.numero}>
                <td className="dato">#{b.numero}</td>
                <td>{b.patio}</td>
                <td>{b.trayecto}</td>
                <td className="dato">{b.primeraSalida}</td>
                <td className="dato">{b.ultimaLlegada}</td>
                <td className="dato" title={b.viajes.join('  ·  ')}>{b.viajes.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
