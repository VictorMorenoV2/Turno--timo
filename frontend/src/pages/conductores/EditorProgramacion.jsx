/**
 * Programación de Conductores - editor de una programación.
 *
 *   1. Datos y reglas:          fecha de operación y restricciones de trabajo
 *   2. Conjuntos y selección:   U, N, D... y el usuario elige el conjunto S de conductores
 *   3. Programación:            reparto de tramos, Gantt por conductor y confirmación
 *
 * Cuando la programación se confirma queda bloqueada (solo lectura) y aparece en el Mini FMS.
 */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import Encabezado from '../../components/Encabezado.jsx';
import { peticion } from '../../api.js';
import { formatearFecha } from '../../utils/tiempo.js';
import PasoDatosProgramacion from './PasoDatosProgramacion.jsx';
import PasoConjuntos from './PasoConjuntos.jsx';
import PasoProgramar from './PasoProgramar.jsx';

const pasos = ['Datos y reglas', 'Conjuntos y selección', 'Programación'];

export default function EditorProgramacion() {
  const { id } = useParams();
  const [datos, setDatos] = useState(null); // { programacion, solucion }
  const [pasoActual, setPasoActual] = useState(1);
  const [error, setError] = useState('');

  async function cargar() {
    try {
      const respuesta = await peticion('GET', '/programacion-conductores/' + id);
      setDatos(respuesta);
      return respuesta;
    } catch (err) {
      setError(err.message);
      return null;
    }
  }

  useEffect(() => {
    // Si ya está confirmada o calculada, se abre directamente en el paso 3
    cargar().then((r) => {
      if (r && (r.programacion.estado === 'CONFIRMADA' || r.programacion.programada_en)) setPasoActual(3);
    });
  }, [id]);

  if (error) return <div><Encabezado /><main className="contenedor"><p className="mensaje-error">{error}</p></main></div>;
  if (!datos) return <div><Encabezado /><main className="contenedor"><p className="texto-suave">Cargando...</p></main></div>;

  const { programacion } = datos;
  const confirmada = programacion.estado === 'CONFIRMADA';

  return (
    <div>
      <Encabezado />
      <main className="contenedor contenedor-ancho">
        <Link to="/conductores" className="enlace-volver">← Volver a Programación de Conductores</Link>
        <p className="etiqueta-seccion">Programación #{programacion.id}</p>
        <h2>{programacion.cuadro} · {formatearFecha(programacion.fecha_operacion)}</h2>

        {confirmada && (
          <div className="aviso-bloqueo">
            <Lock size={18} />
            <div>
              <strong>Programación confirmada.</strong>
              <span>
                Confirmada el {new Date(programacion.confirmado_en).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' })} por {programacion.confirmado_por || '—'}.
                Ya no se puede modificar y está disponible en el Mini FMS.
              </span>
            </div>
          </div>
        )}

        <div className="pasos">
          {pasos.map((nombre, indice) => {
            const numero = indice + 1;
            return (
              <button
                key={numero}
                className={'paso' + (pasoActual === numero ? ' paso-activo' : '')}
                onClick={() => setPasoActual(numero)}
              >
                <span className="paso-numero">{numero}</span> {nombre}
                {confirmada && numero < 3 && <Lock size={12} />}
              </button>
            );
          })}
        </div>

        <div className="panel">
          <fieldset className="fieldset-bloqueo" disabled={confirmada}>
            {pasoActual === 1 && <PasoDatosProgramacion datos={datos} alGuardar={cargar} />}
            {pasoActual === 2 && <PasoConjuntos datos={datos} alGuardar={cargar} />}
          </fieldset>
          {pasoActual === 3 && <PasoProgramar datos={datos} alCambiar={cargar} />}
        </div>

        <div className="navegacion-pasos">
          <button className="boton-secundario" disabled={pasoActual === 1} onClick={() => setPasoActual(pasoActual - 1)}>
            ← Anterior
          </button>
          {pasoActual < pasos.length && <button onClick={() => setPasoActual(pasoActual + 1)}>Siguiente →</button>}
        </div>
      </main>
    </div>
  );
}
