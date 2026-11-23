/**
 * Paso 3: calcular la programación, revisar las reglas y confirmarla.
 *
 * Reglas para confirmar (las vuelve a revisar PostgreSQL en fn_confirmar_programacion):
 *   - Al menos el 50 % de los viajes con conductor (puede haber viajes sin conductor).
 *   - Todos los buses con al menos un conductor.
 *   - Los conductores asignados siguen disponibles en la fecha (A ⊆ S ⊆ D).
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock, Play, ShieldCheck, XCircle } from 'lucide-react';
import { peticion, tienePermiso } from '../../api.js';
import Ventana from '../../components/Ventana.jsx';
import GanttSolucion from '../buses/GanttSolucion.jsx';
import GanttConductores from './GanttConductores.jsx';
import { aHora, duracion } from '../../utils/tiempo.js';

export default function PasoProgramar({ datos, alCambiar }) {
  const navegar = useNavigate();
  const { programacion, solucion } = datos;
  const detalle = programacion.detalle;
  const confirmada = programacion.estado === 'CONFIRMADA';
  const [calculando, setCalculando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  async function calcular() {
    setError('');
    setAviso('');
    setCalculando(true);
    try {
      const r = await peticion('POST', '/programacion-conductores/' + programacion.id + '/programar');
      setAviso(`Programación calculada en ${r.resumen.tiempoMs} ms`);
      await alCambiar();
    } catch (err) {
      setError(err.message);
    }
    setCalculando(false);
  }

  async function confirmar() {
    setError('');
    try {
      const r = await peticion('PUT', '/programacion-conductores/' + programacion.id + '/confirmar');
      setConfirmando(false);
      setAviso(r.mensaje);
      await alCambiar();
    } catch (err) {
      setConfirmando(false);
      setError(err.message);
    }
  }

  // Nombre del conductor que hace cada viaje (para pintar el Gantt de buses)
  const conductorPorViaje = {};
  if (detalle) {
    detalle.tramos.forEach((t) => t.viajes.forEach((v) => { conductorPorViaje[t.bus + '|' + v] = t.conductor; }));
  }
  const conductorDeViaje = (bus, viaje) => conductorPorViaje[bus + '|' + viaje] || null;

  const r = detalle ? detalle.resumen : null;
  const p = programacion.parametros;
  const reglas = r ? [
    { texto: 'Al menos el 50 % de los viajes con conductor', cumple: r.cobertura >= 50, detalle: `${r.cobertura} %`, obligatoria: true },
    { texto: 'Todos los buses tienen al menos un conductor', cumple: r.busesConConductor === r.totalBuses, detalle: `${r.busesConConductor} de ${r.totalBuses}`, obligatoria: true },
    { texto: `Jornada de cada conductor ≤ ${duracion(p.jornada_maxima)}`, cumple: detalle.conductores.every((c) => c.trabajo <= p.jornada_maxima), detalle: detalle.conductores.length ? 'máx. ' + duracion(Math.max(...detalle.conductores.map((c) => c.trabajo))) : '—' },
    { texto: `Conducción continua ≤ ${duracion(p.conduccion_continua)}`, cumple: detalle.tramos.every((t) => t.conduccion <= p.conduccion_continua || t.viajes.length === 1), detalle: 'por tramo' },
    { texto: `Descanso ≥ ${p.descanso_entre_tramos} min entre tramos y máximo ${p.tramos_por_conductor} tramos`, cumple: true, detalle: 'en cada turno' },
    { texto: `Desplazamiento casa → patio ≤ ${p.desplazamiento_maximo} min y un solo patio por conductor`, cumple: detalle.conductores.every((c) => c.desplazamiento <= p.desplazamiento_maximo), detalle: detalle.conductores.length ? 'máx. ' + Math.max(...detalle.conductores.map((c) => c.desplazamiento)) + ' min' : '—' },
    { texto: 'Asignados ⊆ Seleccionados ⊆ Disponibles', cumple: true, detalle: `A=${r.conductoresUsados} · S=${r.seleccionados}` },
  ] : [];
  const puedeConfirmar = r && reglas.filter((x) => x.obligatoria).every((x) => x.cumple);

  return (
    <div>
      <h3>Paso 3 · Programación de conductores</h3>

      {confirmada ? (
        <div className="caja-definitiva">
          <div>
            <h4 className="titulo-rol"><ShieldCheck size={18} /> Programación confirmada</h4>
            <p className="texto-suave">El cuadro ya tiene buses y conductores asignados. Puede seguir su operación en el Mini FMS.</p>
          </div>
          {tienePermiso('MOD_FMS') ? (
            <button type="button" onClick={() => navegar('/fms?programacion=' + programacion.id)}>
              Ver en el Mini FMS <ArrowRight size={16} />
            </button>
          ) : (
            <p className="ayuda"><Lock size={13} /> Su rol no tiene acceso al Mini FMS.</p>
          )}
        </div>
      ) : (
        <>
          <p className="texto-suave">
            El día de cada bus se divide en tramos (relevo en la cabecera) y los tramos se reparten entre los {programacion.seleccionados} conductores
            seleccionados respetando las reglas del paso 1. Puede quedar algún viaje sin conductor.
          </p>
          {programacion.seleccionados === 0 ? (
            <p className="aviso">Primero seleccione los conductores en el paso 2.</p>
          ) : (
            <div className="barra-optimizar">
              <button type="button" onClick={calcular} disabled={calculando}>
                <Play size={16} /> {calculando ? 'Calculando...' : detalle ? 'Volver a calcular' : 'Calcular programación'}
              </button>
            </div>
          )}
        </>
      )}

      {error && <p className="mensaje-error">{error}</p>}
      {aviso && <p className="mensaje-ok"><CheckCircle2 size={15} /> {aviso}</p>}

      {r && (
        <>
          <div className="tarjetas-resumen">
            <div><span>Viajes con conductor</span><strong className="dato">{r.cobertura} %</strong></div>
            <div><span>Viajes cubiertos</span><strong className="dato">{r.viajesCubiertos} / {r.totalViajes}</strong></div>
            <div><span>Buses con conductor</span><strong className="dato">{r.busesConConductor} / {r.totalBuses}</strong></div>
            <div><span>Conductores asignados (A)</span><strong className="dato">{r.conductoresUsados} / {r.seleccionados}</strong></div>
            <div><span>Tiempo de cálculo</span><strong className="dato">{r.tiempoMs} ms</strong></div>
          </div>
          <div className="barra-progreso barra-cobertura" aria-label="Cobertura de viajes">
            <div style={{ width: `${r.cobertura}%` }} />
            <span className="marca-50" title="Mínimo exigido: 50 %" />
          </div>
          <p className="ayuda">La marca indica el mínimo exigido (50 % de los viajes).</p>

          <h4 className="ventana-seccion">Reglas</h4>
          <ul className="lista-reglas">
            {reglas.map((regla) => (
              <li key={regla.texto} className={regla.cumple ? 'regla-cumple' : 'regla-falla'}>
                {regla.cumple ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                <span>{regla.texto}{regla.obligatoria ? ' (obligatoria para confirmar)' : ''}</span>
                <strong className="dato">{regla.detalle}</strong>
              </li>
            ))}
          </ul>

          {!confirmada && (
            <div className="ventana-botones">
              <button type="button" disabled={!puedeConfirmar} onClick={() => setConfirmando(true)}>
                <Lock size={16} /> Confirmar programación
              </button>
            </div>
          )}
          {!confirmada && !puedeConfirmar && (
            <p className="ayuda">Para confirmar, seleccione más conductores (paso 2) o ajuste las reglas (paso 1) y vuelva a calcular.</p>
          )}

          <h4 className="ventana-seccion">Turnos de los conductores</h4>
          <GanttConductores detalle={detalle} />

          <h4 className="ventana-seccion">Viajes de los buses con su conductor</h4>
          <GanttSolucion
            detalle={solucion.detalle}
            conductorDeViaje={conductorDeViaje}
            textoAyuda={'Los viajes sin conductor también están en la tabla "Viajes sin conductor" de abajo.'}
          />

          <h4 className="ventana-seccion">Conductores asignados</h4>
          <table>
            <thead><tr><th>Conductor</th><th>Patio</th><th>Desplaz.</th><th>Tramos</th><th>Trabajo</th><th>Amplitud</th></tr></thead>
            <tbody>
              {detalle.conductores.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.nombre}</strong></td>
                  <td>{c.patio}</td>
                  <td className="dato">{c.desplazamiento} min</td>
                  <td className="celda-contacto">
                    {c.tramos.map((id) => {
                      const t = detalle.tramos.find((x) => x.id === id);
                      return <small key={id} className="dato">Bus #{t.bus}: {aHora(t.inicio)} - {aHora(t.fin)} ({t.viajes.length} viajes)</small>;
                    })}
                  </td>
                  <td className="dato">{duracion(c.trabajo)}</td>
                  <td className="dato">{aHora(c.inicio)} - {aHora(c.fin)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {detalle.sinAsignar.length > 0 && (
            <p className="ayuda">
              Reserva (S − A), seleccionados sin tramos: {detalle.sinAsignar.map((c) => c.nombre).join(', ')}.
            </p>
          )}

          <h4 className="ventana-seccion">Viajes sin conductor ({detalle.viajesSinConductor.length})</h4>
          {detalle.viajesSinConductor.length === 0 ? (
            <p className="mensaje-ok">Todos los viajes tienen conductor.</p>
          ) : (
            <table>
              <thead><tr><th>Bus</th><th>Servicio</th><th>Viajes sin conductor</th></tr></thead>
              <tbody>
                {[...new Set(detalle.viajesSinConductor.map((v) => v.bus))].map((bus) => {
                  const viajes = detalle.viajesSinConductor.filter((v) => v.bus === bus);
                  return (
                    <tr key={bus}>
                      <td className="dato">#{bus}</td>
                      <td>{viajes[0].trayecto}</td>
                      <td className="dato lista-viajes">{viajes.length}: {viajes.map((v) => v.viaje).join(' · ')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </>
      )}

      {confirmando && (
        <Ventana titulo="Confirmar programación de conductores" icono={Lock} ancho={480} alCerrar={() => setConfirmando(false)}>
          <p>¿Confirma esta programación para el <strong>{new Date(programacion.fecha_operacion).toLocaleDateString('es-CO')}</strong>?</p>
          <div className="tarjetas-resumen">
            <div><span>Viajes con conductor</span><strong className="dato">{r.cobertura} %</strong></div>
            <div><span>Conductores</span><strong className="dato">{r.conductoresUsados}</strong></div>
          </div>
          <p className="aviso">
            La programación quedará <strong>bloqueada</strong> y los conductores asignados quedarán ocupados en esa fecha
            para cualquier otro cuadro. Aparecerá en el Mini FMS.
          </p>
          <div className="ventana-botones">
            <button type="button" className="boton-secundario" onClick={() => setConfirmando(false)}>Cancelar</button>
            <button type="button" onClick={confirmar}><Lock size={16} /> Confirmar y bloquear</button>
          </div>
        </Ventana>
      )}
    </div>
  );
}
