/**
 * Ventana para crear un cuadro copia a partir de uno existente (fn_copiar_cuadro).
 *
 * Se copian: patios (con sus buses), trayectos con su distancia y tiempos de recorrido,
 * tiempos en vacío y frecuencias.
 * NO se copian: optimizaciones, soluciones ni el bloqueo. La copia queda en BORRADOR, así se puede
 * editar y volver a optimizar aunque el cuadro original esté bloqueado.
 *
 * Props:
 *  - cuadro:   cuadro original ({ id, nombre, descripcion })
 *  - alCopiar: función que recibe (cuadroNuevo, mensaje) cuando la copia se crea
 *  - alCerrar: función para cerrar la ventana
 */
import { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import Ventana from '../../components/Ventana.jsx';
import { peticion } from '../../api.js';

export default function VentanaCopiarCuadro({ cuadro, alCopiar, alCerrar }) {
  const [nombre, setNombre] = useState('Copia de ' + cuadro.nombre);
  const [descripcion, setDescripcion] = useState(cuadro.descripcion || '');
  const [error, setError] = useState('');
  const [copiando, setCopiando] = useState(false);

  async function copiar(evento) {
    evento.preventDefault();
    setError('');
    setCopiando(true);
    try {
      const nuevo = await peticion('POST', '/cuadros/' + cuadro.id + '/copiar', { nombre, descripcion });
      const mensaje =
        `Cuadro copiado de "${cuadro.nombre}": ${nuevo.patios_copiados} patios, ${nuevo.trayectos_copiados} trayectos, ` +
        `${nuevo.tiempos_vacio_copiados} tiempos en vacío y ${nuevo.frecuencias_copiadas} frecuencias. ` +
        'Revise los datos y optimícelo en el paso 6.';
      alCopiar(nuevo, mensaje);
    } catch (err) {
      setError(err.message);
      setCopiando(false);
    }
  }

  return (
    <Ventana titulo="Copiar cuadro" icono={Copy} ancho={540} alCerrar={alCerrar}>
      <form onSubmit={copiar}>
        <p className="texto-suave">
          Se creará un cuadro nuevo con la misma configuración de <strong>{cuadro.nombre}</strong>.
        </p>

        <label htmlFor="copia-nombre">Nombre de la copia</label>
        <input
          id="copia-nombre"
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
          autoFocus
        />

        <label htmlFor="copia-descripcion">Descripción</label>
        <input
          id="copia-descripcion"
          type="text"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
        />

        {/* Qué se copia y qué no */}
        <div className="resumen-copia">
          <div className="se-copia">
            <strong><Check size={15} /> Se copia</strong>
            <ul>
              <li>Patios y buses de cada patio</li>
              <li>Trayectos, distancias y tiempos de recorrido</li>
              <li>Tiempos en vacío</li>
              <li>Frecuencias por franja horaria</li>
            </ul>
          </div>
          <div className="no-se-copia">
            <strong><X size={15} /> No se copia</strong>
            <ul>
              <li>Optimizaciones y soluciones</li>
              <li>Solución definitiva y bloqueo</li>
              <li>Programaciones de conductores</li>
            </ul>
          </div>
        </div>
        <p className="ayuda">
          La copia queda en BORRADOR: puede editarla y volver a optimizarla sin afectar el cuadro original.
        </p>

        {error && <p className="mensaje-error">{error}</p>}

        <div className="ventana-botones">
          <button type="button" className="boton-secundario" onClick={alCerrar}>Cancelar</button>
          <button type="submit" disabled={copiando}>
            <Copy size={16} /> {copiando ? 'Copiando...' : 'Crear copia'}
          </button>
        </div>
      </form>
    </Ventana>
  );
}
