/**
 * Paso 1: fecha de operación y restricciones de tiempo de trabajo.
 * Las reglas se validan en PostgreSQL (fn_validar_parametros_conductores).
 */
import { useState } from 'react';
import { peticion } from '../../api.js';
import { duracion, fechaInput, fechaMasDias } from '../../utils/tiempo.js';

// Restricciones que el usuario puede ajustar, con su explicación
const REGLAS = [
  { clave: 'jornada_maxima', nombre: 'Jornada máxima de trabajo', ayuda: 'Minutos que un conductor puede trabajar en el día (240 a 720).' },
  { clave: 'conduccion_continua', nombre: 'Conducción continua máxima', ayuda: 'Minutos manejando sin una pausa de 15 minutos (60 a 360).' },
  { clave: 'descanso_entre_tramos', nombre: 'Descanso entre tramos', ayuda: 'Minutos mínimos de descanso entre dos tramos de un turno partido (15 a 240).' },
  { clave: 'tramos_por_conductor', nombre: 'Tramos por conductor', ayuda: '1 = turno continuo, 2 o 3 = turno partido. No son minutos.' },
  { clave: 'tiempo_alistamiento', nombre: 'Alistamiento', ayuda: 'Minutos de presentación antes de salir (revisión del bus, 0 a 60).' },
  { clave: 'desplazamiento_maximo', nombre: 'Desplazamiento máximo casa → patio', ayuda: 'No se asigna a un patio más lejos que esto (10 a 300).' },
  { clave: 'amplitud_maxima', nombre: 'Amplitud máxima de la jornada', ayuda: 'Desde que empieza el primer tramo hasta que termina el último (240 a 960).' },
];

export default function PasoDatosProgramacion({ datos, alGuardar }) {
  const { programacion, solucion } = datos;
  const [fecha, setFecha] = useState(fechaInput(programacion.fecha_operacion));
  const [parametros, setParametros] = useState(programacion.parametros);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  function cambiar(clave, valor) {
    setParametros({ ...parametros, [clave]: valor === '' ? '' : Number(valor) });
  }

  async function guardar(evento) {
    evento.preventDefault();
    setError('');
    setMensaje('');
    try {
      const r = await peticion('PUT', '/programacion-conductores/' + programacion.id, { fecha_operacion: fecha, parametros });
      setMensaje(r.mensaje);
      alGuardar();
    } catch (err) {
      setError(err.message);
    }
  }

  const trayectos = solucion.detalle.trayectos;

  return (
    <form onSubmit={guardar}>
      <h3>Paso 1 · Datos y reglas de trabajo</h3>

      <div className="tarjetas-resumen">
        <div><span>Cuadro</span><strong>{programacion.cuadro}</strong></div>
        <div><span>Buses</span><strong className="dato">{solucion.buses_usados}</strong></div>
        <div><span>Viajes del día</span><strong className="dato">{solucion.total_viajes}</strong></div>
        <div><span>Servicios</span><strong className="dato">{trayectos.length}</strong></div>
      </div>
      <p className="ayuda">Servicios: {trayectos.map((t) => t.nombre).join(' · ')}</p>

      <div className="formulario-linea">
        <div>
          <label htmlFor="prog-fecha">Fecha de operación</label>
          <input id="prog-fecha" type="date" min={fechaMasDias(0)} value={fecha} onChange={(e) => setFecha(e.target.value)} required />
        </div>
      </div>

      <h4 className="ventana-seccion">Restricciones de trabajo</h4>
      <table>
        <thead><tr><th>Regla</th><th>Valor</th><th>Equivale a</th><th>Explicación</th></tr></thead>
        <tbody>
          {REGLAS.map((r) => (
            <tr key={r.clave}>
              <td><strong>{r.nombre}</strong></td>
              <td>
                <input
                  className="input-tiempo"
                  type="number"
                  aria-label={r.nombre}
                  value={parametros[r.clave]}
                  onChange={(e) => cambiar(r.clave, e.target.value)}
                  required
                />
              </td>
              <td className="dato">{r.clave === 'tramos_por_conductor' ? parametros[r.clave] + ' tramos' : duracion(Number(parametros[r.clave]) || 0)}</td>
              <td className="texto-suave">{r.ayuda}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="ayuda">
        Cada tramo dura como máximo jornada ÷ tramos por conductor
        ({duracion(Math.floor((Number(parametros.jornada_maxima) || 0) / (Number(parametros.tramos_por_conductor) || 1)))}).
        Al guardar se borra el cálculo anterior; si cambia la fecha también se borra la selección de conductores.
      </p>

      {error && <p className="mensaje-error">{error}</p>}
      {mensaje && <p className="mensaje-ok">{mensaje}</p>}
      <div className="ventana-botones">
        <button type="submit">Guardar datos y reglas</button>
      </div>
    </form>
  );
}
