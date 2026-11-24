/**
 * Programación de Buses - Crear / editar un cuadro.
 *
 * El cuadro se parametriza en 5 pasos y se resuelve en el paso 6:
 *   1. Datos generales
 *   2. Patios y buses por patio            (desde cero o importados de tablas auxiliares)
 *   3. Trayectos y distancia               (desde cero o importados de tablas auxiliares)
 *   4. Tiempos de recorrido y tiempos en vacío
 *   5. Frecuencias
 *   6. Solución (optimización, confirmación y diagrama de Gantt)
 *
 * Si el cuadro es nuevo, solo se muestra el paso 1. Al guardarlo
 * ya existe en la base de datos y se habilitan los demás pasos.
 *
 * Cuando se confirma la solución definitiva el cuadro queda BLOQUEADO:
 * los pasos 1 a 5 se muestran en modo solo lectura (y PostgreSQL rechaza cualquier cambio).
 * Si se necesita cambiar un cuadro bloqueado, se crea una copia editable (VentanaCopiarCuadro).
 */
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Copy, Lock } from 'lucide-react';
import Encabezado from '../../components/Encabezado.jsx';
import { peticion } from '../../api.js';
import VentanaCopiarCuadro from './VentanaCopiarCuadro.jsx';
import PasoDatosGenerales from './PasoDatosGenerales.jsx';
import PasoPatios from './PasoPatios.jsx';
import PasoTrayectos from './PasoTrayectos.jsx';
import PasoTiempos from './PasoTiempos.jsx';
import PasoFrecuencias from './PasoFrecuencias.jsx';
import PasoSolucion from './PasoSolucion.jsx';

const pasos = ['Datos generales', 'Patios', 'Trayectos', 'Tiempos', 'Frecuencias', 'Solución'];

function formatearFecha(fecha) {
  return new Date(fecha).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function EditorCuadro() {
  const { id } = useParams(); // undefined cuando es un cuadro nuevo
  const navegar = useNavigate();
  const location = useLocation();
  // Al crear un cuadro se llega aquí con { paso: 2 } para seguir en el paso de patios
  const [pasoActual, setPasoActual] = useState(location.state?.paso || 1);
  const [bloqueo, setBloqueo] = useState(null); // información del bloqueo (null = aún no se sabe)
  const [mensaje, setMensaje] = useState('');   // por ejemplo, el resultado de copiar un cuadro
  const [error, setError] = useState('');
  const [cuadroACopiar, setCuadroACopiar] = useState(null); // cuadro de la ventana "Copiar cuadro"

  const esNuevo = !id;
  const bloqueado = bloqueo !== null && bloqueo.bloqueado;

  async function cargarBloqueo(irASolucion = false) {
    if (esNuevo) return;
    const datos = await peticion('GET', '/optimizacion/cuadros/' + id + '/bloqueo');
    setBloqueo(datos);
    // Un cuadro bloqueado se abre directamente en el paso 6 (su solución)
    if (datos.bloqueado && irASolucion) setPasoActual(6);
  }

  // Se ejecuta al abrir el editor y cada vez que cambia el cuadro (por ejemplo, al pasar a una copia)
  useEffect(() => {
    setBloqueo(null);
    setError('');
    setMensaje(location.state?.mensaje || '');
    cargarBloqueo(!location.state?.paso);
  }, [id]);

  // Abre la ventana "Copiar cuadro" con el nombre y la descripción del cuadro actual
  async function abrirCopia() {
    try {
      setCuadroACopiar(await peticion('GET', '/cuadros/' + id));
    } catch (err) {
      setError(err.message);
    }
  }

  // La copia se abre en este mismo editor, en el paso 1
  function alCopiar(cuadroNuevo, textoMensaje) {
    setCuadroACopiar(null);
    setPasoActual(1);
    navegar('/buses/cuadros/' + cuadroNuevo.nuevo_id, { state: { paso: 1, mensaje: textoMensaje } });
  }

  // Cuando se crea el cuadro, se cambia la dirección a /buses/cuadros/:id y se pasa al paso 2
  function alGuardarCuadro(cuadro) {
    if (esNuevo) {
      navegar('/buses/cuadros/' + cuadro.id, { state: { paso: 2 } });
      setPasoActual(2);
    }
  }

  return (
    <div>
      <Encabezado />
      <main className={'contenedor' + (pasoActual === 6 ? ' contenedor-ancho' : '')}>
        <Link to="/buses" className="enlace-volver">← Volver a la lista de cuadros</Link>
        <h2>{esNuevo ? 'Nuevo cuadro' : 'Cuadro #' + id}</h2>

        {mensaje && pasoActual === 1 && <p className="mensaje-ok">{mensaje}</p>}
        {error && <p className="mensaje-error">{error}</p>}

        {bloqueado && (
          <div className="aviso-bloqueo">
            <Lock size={18} />
            <div>
              <strong>Cuadro bloqueado con su solución definitiva.</strong>
              <span>
                Confirmado por {bloqueo.bloqueado_por || '—'} el {formatearFecha(bloqueo.bloqueado_en)} ·
                solución de la iteración {bloqueo.solucion_iteracion} con {bloqueo.solucion_buses} buses.
                Los pasos 1 a 5 son de solo lectura. Para hacer cambios, cree una copia editable.
              </span>
            </div>
            <button type="button" className="boton-secundario boton-pequeno" onClick={abrirCopia}>
              <Copy size={14} /> Crear una copia editable
            </button>
          </div>
        )}

        {/* Barra de pasos */}
        <div className="pasos">
          {pasos.map((nombre, indice) => {
            const numero = indice + 1;
            const deshabilitado = esNuevo && numero > 1;
            return (
              <button
                key={numero}
                className={'paso' + (pasoActual === numero ? ' paso-activo' : '')}
                disabled={deshabilitado}
                onClick={() => setPasoActual(numero)}
              >
                <span className="paso-numero">{numero}</span> {nombre}
                {bloqueado && numero < 6 && <Lock size={12} />}
              </button>
            );
          })}
        </div>

        {/* key: si cambia el cuadro (por ejemplo, al abrir una copia) los pasos se vuelven a cargar */}
        <div className="panel" key={id || 'nuevo'}>
          {/* fieldset disabled: deshabilita de una vez todos los campos y botones de los pasos 1 a 5 */}
          <fieldset className="fieldset-bloqueo" disabled={bloqueado}>
            {pasoActual === 1 && <PasoDatosGenerales cuadroId={id} alGuardar={alGuardarCuadro} />}
            {pasoActual === 2 && <PasoPatios cuadroId={id} />}
            {pasoActual === 3 && <PasoTrayectos cuadroId={id} />}
            {pasoActual === 4 && <PasoTiempos cuadroId={id} />}
            {pasoActual === 5 && <PasoFrecuencias cuadroId={id} />}
          </fieldset>
          {pasoActual === 6 && <PasoSolucion cuadroId={id} bloqueo={bloqueo} alConfirmar={() => cargarBloqueo()} />}
        </div>

        {/* Botones para moverse entre pasos */}
        {!esNuevo && (
          <div className="navegacion-pasos">
            <button className="boton-secundario" disabled={pasoActual === 1} onClick={() => setPasoActual(pasoActual - 1)}>
              ← Anterior
            </button>
            {pasoActual < pasos.length ? (
              <button onClick={() => setPasoActual(pasoActual + 1)}>Siguiente →</button>
            ) : (
              <button onClick={() => navegar('/buses')}>Finalizar</button>
            )}
          </div>
        )}
      </main>

      {cuadroACopiar && (
        <VentanaCopiarCuadro cuadro={cuadroACopiar} alCopiar={alCopiar} alCerrar={() => setCuadroACopiar(null)} />
      )}
    </div>
  );
}
