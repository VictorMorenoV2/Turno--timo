/**
 * Paso 6: Solución del cuadro.
 *
 *  1. Revisa que el cuadro esté completo (fn_validar_cuadro).
 *  2. Inicia la optimización y muestra el tiempo que lleva procesando.
 *  3. Mientras trabaja, consulta el avance cada 0,7 segundos y actualiza la gráfica.
 *  4. Cada mejora se guarda como una solución: el usuario puede verla (con su diagrama de Gantt)
 *     y CONFIRMAR una como definitiva (fn_confirmar_solucion). Al confirmar, el cuadro queda
 *     BLOQUEADO y puede pasar al módulo de Programación de Conductores.
 *
 * Props:
 *  - cuadroId
 *  - alConfirmar: avisa al editor que el cuadro se bloqueó (para mostrar el aviso arriba)
 */
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock, Play, ShieldCheck, Timer } from 'lucide-react';
import { peticion, tienePermiso } from '../../api.js';
import Ventana from '../../components/Ventana.jsx';
import GraficoIteraciones from './GraficoIteraciones.jsx';
import DetalleSolucion from './DetalleSolucion.jsx';

function formatearCosto(valor) {
  return Math.round(Number(valor)).toLocaleString('es-CO');
}

// 12345 ms -> "12,3 s"
function formatearTiempo(ms) {
  return (ms / 1000).toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' s';
}

export default function PasoSolucion({ cuadroId, alConfirmar }) {
  const navegar = useNavigate();
  const [problemas, setProblemas] = useState(null);       // null = cargando
  const [bloqueado, setBloqueado] = useState(false);
  const [corridas, setCorridas] = useState([]);
  const [corrida, setCorrida] = useState(null);           // corrida que se está mostrando
  const [iteraciones, setIteraciones] = useState([]);
  const [soluciones, setSoluciones] = useState([]);
  const [solucionVista, setSolucionVista] = useState(null); // detalle de la solución que se está viendo
  const [porConfirmar, setPorConfirmar] = useState(null);   // solución en la ventana de confirmación
  const [cantidadIteraciones, setCantidadIteraciones] = useState(2000);
  const [cronometro, setCronometro] = useState(0);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  // Se guardan en "ref" para que el temporizador siempre lea el valor más reciente
  const ultimaIteracion = useRef(0);
  const ultimaRespuesta = useRef({ duracion: 0, recibida: Date.now() });

  async function cargarCorridas() {
    const lista = await peticion('GET', '/optimizacion/cuadros/' + cuadroId + '/corridas');
    setCorridas(lista);
    return lista;
  }

  // Trae el estado de una corrida. Si "reiniciar" es true, vuelve a pedir todas las iteraciones.
  async function cargarCorrida(corridaId, reiniciar = false) {
    const desde = reiniciar ? 0 : ultimaIteracion.current;
    const datos = await peticion('GET', '/optimizacion/corridas/' + corridaId + '?desde=' + desde);

    setCorrida(datos.corrida);
    setSoluciones(datos.soluciones);
    setIteraciones((anteriores) => (reiniciar ? datos.iteraciones : [...anteriores, ...datos.iteraciones]));
    if (datos.iteraciones.length > 0) {
      ultimaIteracion.current = datos.iteraciones[datos.iteraciones.length - 1].numero;
    } else if (reiniciar) {
      ultimaIteracion.current = 0;
    }
    ultimaRespuesta.current = { duracion: datos.corrida.duracion_ms, recibida: Date.now() };
    setCronometro(datos.corrida.duracion_ms);
    return datos;
  }

  // Al abrir el paso: si el cuadro está bloqueado se muestra su solución definitiva;
  // si no, se valida el cuadro y se muestra la última corrida (si hay)
  useEffect(() => {
    async function iniciar() {
      try {
        const bloqueo = await peticion('GET', '/optimizacion/cuadros/' + cuadroId + '/bloqueo');
        setBloqueado(bloqueo.bloqueado);
        setProblemas(await peticion('GET', '/optimizacion/cuadros/' + cuadroId + '/validar'));
        const lista = await cargarCorridas();

        if (bloqueo.bloqueado && bloqueo.solucion_id) {
          const definitiva = await peticion('GET', '/optimizacion/soluciones/' + bloqueo.solucion_id);
          await cargarCorrida(definitiva.corrida_id, true);
          setSolucionVista(definitiva);
        } else if (lista.length > 0) {
          const datos = await cargarCorrida(lista[0].id, true);
          const ultima = datos.soluciones[datos.soluciones.length - 1];
          if (ultima) verSolucion(ultima.id);
        }
      } catch (err) {
        setError(err.message);
      }
    }
    iniciar();
  }, [cuadroId]);

  const enProceso = corrida && corrida.estado === 'EN_PROCESO';

  // Mientras la corrida está en proceso: consultar el avance cada 0,7 s y mover el cronómetro
  useEffect(() => {
    if (!enProceso) return undefined;

    const consulta = setInterval(async () => {
      try {
        const datos = await cargarCorrida(corrida.id);
        if (datos.corrida.estado !== 'EN_PROCESO') {
          cargarCorridas();
          const ultima = datos.soluciones[datos.soluciones.length - 1];
          if (ultima) verSolucion(ultima.id);
        }
      } catch (err) {
        setError(err.message);
      }
    }, 700);

    const reloj = setInterval(() => {
      const { duracion, recibida } = ultimaRespuesta.current;
      setCronometro(duracion + (Date.now() - recibida));
    }, 100);

    return () => {
      clearInterval(consulta);
      clearInterval(reloj);
    };
  }, [enProceso, corrida && corrida.id]);

  async function optimizar() {
    setError('');
    setAviso('');
    try {
      const respuesta = await peticion('POST', '/optimizacion/cuadros/' + cuadroId + '/optimizar', {
        iteraciones: Number(cantidadIteraciones),
      });
      setSolucionVista(null);
      setIteraciones([]);
      ultimaIteracion.current = 0;
      await cargarCorrida(respuesta.corrida_id, true);
      cargarCorridas();
    } catch (err) {
      setError(err.message);
    }
  }

  async function verSolucion(solucionId) {
    try {
      setSolucionVista(await peticion('GET', '/optimizacion/soluciones/' + solucionId));
    } catch (err) {
      setError(err.message);
    }
  }

  // Confirmar la solución definitiva (después de la ventana de confirmación)
  async function confirmar() {
    setError('');
    try {
      const r = await peticion('PUT', '/optimizacion/cuadros/' + cuadroId + '/solucion', { solucion_id: porConfirmar.id });
      setPorConfirmar(null);
      setAviso(r.mensaje);
      setBloqueado(true);
      await cargarCorrida(corrida.id);
      await verSolucion(porConfirmar.id);
      if (alConfirmar) alConfirmar();
    } catch (err) {
      setPorConfirmar(null);
      setError(err.message);
    }
  }

  async function cambiarCorrida(corridaId) {
    setSolucionVista(null);
    setIteraciones([]);
    ultimaIteracion.current = 0;
    const datos = await cargarCorrida(corridaId, true);
    const ultima = datos.soluciones[datos.soluciones.length - 1];
    if (ultima) verSolucion(ultima.id);
  }

  if (problemas === null) return <p className="texto-suave">Cargando...</p>;

  // Mejora de la mejor solución respecto a la solución inicial (iteración 0)
  const inicial = soluciones.find((s) => s.iteracion === 0);
  const mejor = soluciones.length > 0 ? soluciones.reduce((a, b) => (Number(b.costo) < Number(a.costo) ? b : a)) : null;
  const mejora = inicial && mejor ? (1 - Number(mejor.costo) / Number(inicial.costo)) * 100 : 0;
  const puedeIrAConductores = tienePermiso('MOD_CONDUCTORES');

  return (
    <div>
      <h3>Paso 6 · Solución del cuadro</h3>

      {bloqueado ? (
        // ---------- Cuadro bloqueado: solución definitiva ----------
        <div className="caja-definitiva">
          <div>
            <h4 className="titulo-rol"><ShieldCheck size={18} /> Solución definitiva confirmada</h4>
            <p className="texto-suave">
              El cuadro ya no se puede modificar ni volver a optimizar. Su programación de buses está lista para
              asignar conductores.
            </p>
          </div>
          {puedeIrAConductores ? (
            <button type="button" onClick={() => navegar('/conductores?cuadro=' + cuadroId)}>
              Continuar a Programación de Conductores <ArrowRight size={16} />
            </button>
          ) : (
            <p className="ayuda"><Lock size={13} /> Su rol no tiene acceso al módulo de Programación de Conductores.</p>
          )}
        </div>
      ) : (
        <>
          <p className="texto-suave">
            El optimizador ajusta las frecuencias, los tiempos de recorrido y los tiempos en vacío dentro de sus valores
            mínimo y máximo, buscando usar menos buses y menos tiempo en vacío sin alejarse mucho de los valores óptimos.
          </p>

          {problemas.length > 0 ? (
            <div className="aviso">
              <strong>Complete el cuadro antes de optimizar:</strong>
              <ul className="lista-problemas">
                {problemas.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
          ) : (
            <div className="barra-optimizar">
              <div>
                <label htmlFor="iteraciones">Iteraciones</label>
                <input
                  id="iteraciones"
                  className="input-tiempo"
                  type="number"
                  min="50"
                  max="20000"
                  step="50"
                  value={cantidadIteraciones}
                  onChange={(e) => setCantidadIteraciones(e.target.value)}
                  disabled={enProceso}
                />
              </div>
              <button type="button" onClick={optimizar} disabled={enProceso}>
                <Play size={16} /> {enProceso ? 'Optimizando...' : 'Optimizar cuadro'}
              </button>
            </div>
          )}
        </>
      )}

      {corridas.length > 1 && (
        <div className="barra-optimizar">
          <div>
            <label htmlFor="corrida">Corrida</label>
            <select id="corrida" value={corrida ? corrida.id : ''} onChange={(e) => cambiarCorrida(Number(e.target.value))} disabled={enProceso}>
              {corridas.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.id} · {c.iteraciones} iteraciones · {c.estado === 'TERMINADA' ? 'mejor ' + formatearCosto(c.mejor_costo) : c.estado}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {error && <p className="mensaje-error">{error}</p>}
      {aviso && <p className="mensaje-ok"><CheckCircle2 size={15} /> {aviso}</p>}

      {corrida && (
        <>
          {/* Indicadores de la corrida */}
          <div className="tarjetas-resumen">
            <div>
              <span><Timer size={14} /> Tiempo procesando</span>
              <strong className="dato">{formatearTiempo(cronometro)}</strong>
            </div>
            <div>
              <span>Iteraciones</span>
              <strong className="dato">{corrida.iteraciones_hechas} / {corrida.iteraciones}</strong>
            </div>
            <div>
              <span>Mejor costo</span>
              <strong className="dato">{mejor ? formatearCosto(mejor.costo) : '—'}</strong>
            </div>
            <div>
              <span>Mejora vs. inicial</span>
              <strong className="dato">{mejora.toLocaleString('es-CO', { maximumFractionDigits: 1 })} %</strong>
            </div>
          </div>

          <div className="barra-progreso" aria-label="Avance de la optimización">
            <div style={{ width: `${(corrida.iteraciones_hechas / corrida.iteraciones) * 100}%` }} />
          </div>
          <p className="ayuda">
            Estado: <strong>{corrida.estado === 'EN_PROCESO' ? 'En proceso' : corrida.estado === 'TERMINADA' ? 'Terminada' : 'Error'}</strong>
            {corrida.mensaje && corrida.estado !== 'EN_PROCESO' ? ' · ' + corrida.mensaje : ''}
          </p>

          <h4 className="ventana-seccion">Mejora de la optimización por iteración</h4>
          <GraficoIteraciones
            iteraciones={iteraciones}
            soluciones={soluciones}
            totalIteraciones={corrida.iteraciones}
            solucionVista={solucionVista && solucionVista.id}
            alElegirSolucion={verSolucion}
          />

          <h4 className="ventana-seccion">Soluciones encontradas</h4>
          <table>
            <thead>
              <tr>
                <th>Iteración</th><th>Costo</th><th>Buses</th><th>Viajes</th><th>Min. en vacío</th>
                <th>Mejora vs. inicial</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {soluciones.length === 0 && <tr><td colSpan="7" className="sin-datos">Aún no hay soluciones</td></tr>}
              {soluciones.map((s) => (
                <tr key={s.id} className={solucionVista && solucionVista.id === s.id ? 'fila-activa' : ''}>
                  <td className="dato">{s.iteracion === 0 ? '0 (inicial)' : s.iteracion}</td>
                  <td className="dato">{formatearCosto(s.costo)}</td>
                  <td className="dato">{s.buses_usados}</td>
                  <td className="dato">{s.total_viajes}</td>
                  <td className="dato">{s.minutos_vacio}</td>
                  <td className="dato">
                    {inicial ? ((1 - Number(s.costo) / Number(inicial.costo)) * 100).toLocaleString('es-CO', { maximumFractionDigits: 1 }) + ' %' : '—'}
                  </td>
                  <td className="acciones">
                    <button className="boton-pequeno boton-secundario" onClick={() => verSolucion(s.id)}>Ver</button>
                    {s.seleccionada && <span className="estado estado-bloqueado"><Lock size={11} /> Definitiva</span>}
                    {!s.seleccionada && !bloqueado && (
                      <button className="boton-pequeno" onClick={() => setPorConfirmar(s)} disabled={enProceso}>
                        Confirmar como definitiva
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {solucionVista && (
            <>
              <h4 className="ventana-seccion">
                Detalle de la solución · iteración {solucionVista.iteracion}
                {solucionVista.seleccionada && ' (solución definitiva del cuadro)'}
              </h4>
              <DetalleSolucion solucion={solucionVista} />
            </>
          )}
        </>
      )}

      {/* Ventana de confirmación: después de esto el cuadro queda bloqueado */}
      {porConfirmar && (
        <Ventana titulo="Confirmar solución definitiva" icono={Lock} ancho={480} alCerrar={() => setPorConfirmar(null)}>
          <p>
            ¿Confirma la solución de la <strong>iteración {porConfirmar.iteracion}</strong> como definitiva?
          </p>
          <div className="tarjetas-resumen">
            <div><span>Costo</span><strong className="dato">{formatearCosto(porConfirmar.costo)}</strong></div>
            <div><span>Buses</span><strong className="dato">{porConfirmar.buses_usados}</strong></div>
            <div><span>Viajes</span><strong className="dato">{porConfirmar.total_viajes}</strong></div>
          </div>
          <p className="aviso">
            El cuadro quedará <strong>BLOQUEADO</strong>: no se podrán modificar sus patios, trayectos, tiempos ni
            frecuencias, ni volver a optimizarlo. Esta acción no se puede deshacer desde el sistema.
          </p>
          <div className="ventana-botones">
            <button type="button" className="boton-secundario" onClick={() => setPorConfirmar(null)}>Cancelar</button>
            <button type="button" onClick={confirmar}><Lock size={16} /> Confirmar y bloquear</button>
          </div>
        </Ventana>
      )}
    </div>
  );
}
