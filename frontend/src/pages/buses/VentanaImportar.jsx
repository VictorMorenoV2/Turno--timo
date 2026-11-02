/**
 * Ventana para importar patios o trayectos desde las tablas auxiliares a un cuadro.
 * Los datos se COPIAN al cuadro (fn_importar_patios / fn_importar_trayectos):
 *  - Al importar trayectos se copian también sus tiempos de recorrido y sus frecuencias.
 *  - Los tiempos en vacío se copian cuando el cuadro tiene el patio y el trayecto importados.
 *
 * Props:
 *  - tipo:        'patios' o 'trayectos'
 *  - cuadroId:    cuadro al que se importa
 *  - alImportar:  función que recibe un mensaje con el resultado
 *  - alCerrar:    función para cerrar la ventana
 */
import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import Ventana from '../../components/Ventana.jsx';
import { peticion } from '../../api.js';

export default function VentanaImportar({ tipo, cuadroId, alImportar, alCerrar }) {
  const [registros, setRegistros] = useState([]);
  const [seleccionados, setSeleccionados] = useState([]);
  const [error, setError] = useState('');
  const [importando, setImportando] = useState(false);

  useEffect(() => {
    peticion('GET', '/auxiliares/' + tipo).then(setRegistros).catch((err) => setError(err.message));
  }, [tipo]);

  function cambiarSeleccion(id) {
    if (seleccionados.includes(id)) {
      setSeleccionados(seleccionados.filter((x) => x !== id));
    } else {
      setSeleccionados([...seleccionados, id]);
    }
  }

  function seleccionarTodos() {
    setSeleccionados(seleccionados.length === registros.length ? [] : registros.map((r) => r.id));
  }

  async function importar() {
    setError('');
    setImportando(true);
    try {
      const r = await peticion('POST', '/auxiliares/importar/' + cuadroId + '/' + tipo, { ids: seleccionados });
      let mensaje;
      if (tipo === 'patios') {
        mensaje = `Se importaron ${r.total_patios} patios y ${r.total_tiempos_vacio} tiempos en vacío.`;
      } else {
        mensaje = `Se importaron ${r.total_trayectos} trayectos, ${r.total_frecuencias} frecuencias y ${r.total_tiempos_vacio} tiempos en vacío.`;
      }
      alImportar(mensaje);
    } catch (err) {
      setError(err.message);
      setImportando(false);
    }
  }

  const titulo = tipo === 'patios' ? 'Importar patios' : 'Importar trayectos';

  return (
    <Ventana titulo={titulo} icono={Download} ancho={560} alCerrar={alCerrar}>
      <p className="texto-suave">
        Seleccione los registros de las tablas auxiliares. Se copiarán al cuadro y luego podrá editarlos sin afectar
        las tablas auxiliares. Los que ya estén importados se omiten.
      </p>

      {registros.length === 0 ? (
        <p className="aviso">No hay {tipo} en las tablas auxiliares todavía.</p>
      ) : (
        <>
          <button type="button" className="boton-enlace" onClick={seleccionarTodos}>
            {seleccionados.length === registros.length ? 'Quitar todos' : 'Seleccionar todos'}
          </button>
          <div className="lista-importar">
            {registros.map((r) => (
              <label key={r.id} className="casilla casilla-permiso">
                <input
                  type="checkbox"
                  aria-label={r.nombre}
                  checked={seleccionados.includes(r.id)}
                  onChange={() => cambiarSeleccion(r.id)}
                />
                <span>
                  <strong>{r.nombre}</strong>
                  {tipo === 'patios'
                    ? <small className="dato">{r.cantidad_buses} buses</small>
                    : <small className="dato">{r.distancia_km} km · {r.tiempo_minimo}/{r.tiempo_optimo}/{r.tiempo_maximo} min · {r.total_frecuencias} franjas</small>}
                </span>
              </label>
            ))}
          </div>
        </>
      )}

      {error && <p className="mensaje-error">{error}</p>}

      <div className="ventana-botones">
        <button type="button" className="boton-secundario" onClick={alCerrar}>Cancelar</button>
        <button type="button" onClick={importar} disabled={importando || seleccionados.length === 0}>
          <Download size={16} /> Importar {seleccionados.length > 0 ? `(${seleccionados.length})` : ''}
        </button>
      </div>
    </Ventana>
  );
}
