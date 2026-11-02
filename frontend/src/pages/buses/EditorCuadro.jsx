/**
 * Programación de Buses - Crear / editar un cuadro.
 *
 * El cuadro se parametriza en 5 pasos y se resuelve en el paso 6:
 *   1. Datos generales
 *   2. Patios y buses por patio            (desde cero o importados de tablas auxiliares)
 *   3. Trayectos y distancia               (desde cero o importados de tablas auxiliares)
 *   4. Tiempos de recorrido y tiempos en vacío
 *   5. Frecuencias
 *   6. Solución (optimización)
 *
 * Si el cuadro es nuevo, solo se muestra el paso 1. Al guardarlo
 * ya existe en la base de datos y se habilitan los demás pasos.
 */
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Encabezado from '../../components/Encabezado.jsx';
import PasoDatosGenerales from './PasoDatosGenerales.jsx';
import PasoPatios from './PasoPatios.jsx';
import PasoTrayectos from './PasoTrayectos.jsx';
import PasoTiempos from './PasoTiempos.jsx';
import PasoFrecuencias from './PasoFrecuencias.jsx';
import PasoSolucion from './PasoSolucion.jsx';

const pasos = ['Datos generales', 'Patios', 'Trayectos', 'Tiempos', 'Frecuencias', 'Solución'];

export default function EditorCuadro() {
  const { id } = useParams(); // undefined cuando es un cuadro nuevo
  const navegar = useNavigate();
  const location = useLocation();
  // Al crear un cuadro se llega aquí con { paso: 2 } para seguir en el paso de patios
  const [pasoActual, setPasoActual] = useState(location.state?.paso || 1);

  const esNuevo = !id;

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
              </button>
            );
          })}
        </div>

        <div className="panel">
          {pasoActual === 1 && <PasoDatosGenerales cuadroId={id} alGuardar={alGuardarCuadro} />}
          {pasoActual === 2 && <PasoPatios cuadroId={id} />}
          {pasoActual === 3 && <PasoTrayectos cuadroId={id} />}
          {pasoActual === 4 && <PasoTiempos cuadroId={id} />}
          {pasoActual === 5 && <PasoFrecuencias cuadroId={id} />}
          {pasoActual === 6 && <PasoSolucion cuadroId={id} />}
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
    </div>
  );
}
