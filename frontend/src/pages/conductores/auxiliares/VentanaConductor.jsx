/**
 * Ventana para crear o editar un conductor.
 * Las validaciones (mayor de edad, celular, correo, licencia...) las hace PostgreSQL en fn_guardar_conductor.
 */
import { useState } from 'react';
import { IdCard } from 'lucide-react';
import Ventana from '../../../components/Ventana.jsx';
import { peticion } from '../../../api.js';
import { fechaInput } from '../../../utils/tiempo.js';

export default function VentanaConductor({ conductor, alCerrar, alGuardar }) {
  const esNuevo = !conductor.id;
  const [datos, setDatos] = useState({
    nombres: conductor.nombres || '',
    apellidos: conductor.apellidos || '',
    tipo_documento: conductor.tipo_documento || 'CC',
    numero_documento: conductor.numero_documento || '',
    fecha_nacimiento: conductor.fecha_nacimiento ? fechaInput(conductor.fecha_nacimiento) : '',
    telefono: conductor.telefono || '',
    correo: conductor.correo || '',
    direccion: conductor.direccion || '',
    contacto_emergencia: conductor.contacto_emergencia || '',
    licencia_numero: conductor.licencia_numero || '',
    licencia_categoria: conductor.licencia_categoria || 'C2',
    licencia_vencimiento: conductor.licencia_vencimiento ? fechaInput(conductor.licencia_vencimiento) : '',
    tiempo_desplazamiento: conductor.tiempo_desplazamiento ?? 30,
    activo: conductor.activo ?? true,
  });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  function cambiar(campo, valor) {
    setDatos({ ...datos, [campo]: valor });
  }

  async function guardar(evento) {
    evento.preventDefault();
    setError('');
    setGuardando(true);
    try {
      if (esNuevo) {
        await peticion('POST', '/conductores', datos);
        alGuardar('Conductor registrado');
      } else {
        await peticion('PUT', '/conductores/' + conductor.id, datos);
        alGuardar('Conductor actualizado');
      }
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  }

  return (
    <Ventana titulo={esNuevo ? 'Nuevo conductor' : 'Editar conductor'} icono={IdCard} ancho={680} alCerrar={alCerrar}>
      <form onSubmit={guardar}>
        <h4 className="ventana-seccion">Datos personales</h4>
        <div className="rejilla-campos">
          <div>
            <label htmlFor="con-nombres">Nombres *</label>
            <input id="con-nombres" type="text" value={datos.nombres} onChange={(e) => cambiar('nombres', e.target.value)} required autoFocus />
          </div>
          <div>
            <label htmlFor="con-apellidos">Apellidos *</label>
            <input id="con-apellidos" type="text" value={datos.apellidos} onChange={(e) => cambiar('apellidos', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="con-tipo">Tipo de documento *</label>
            <select id="con-tipo" value={datos.tipo_documento} onChange={(e) => cambiar('tipo_documento', e.target.value)}>
              <option value="CC">Cédula de ciudadanía</option>
              <option value="CE">Cédula de extranjería</option>
              <option value="PP">Pasaporte</option>
            </select>
          </div>
          <div>
            <label htmlFor="con-documento">Número de documento *</label>
            <input id="con-documento" type="text" value={datos.numero_documento} onChange={(e) => cambiar('numero_documento', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="con-nacimiento">Fecha de nacimiento * (la edad se calcula sola)</label>
            <input id="con-nacimiento" type="date" value={datos.fecha_nacimiento} onChange={(e) => cambiar('fecha_nacimiento', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="con-telefono">Teléfono celular *</label>
            <input id="con-telefono" type="tel" maxLength={10} placeholder="3001234567" value={datos.telefono} onChange={(e) => cambiar('telefono', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="con-correo">Correo electrónico</label>
            <input id="con-correo" type="email" value={datos.correo} onChange={(e) => cambiar('correo', e.target.value)} />
          </div>
          <div>
            <label htmlFor="con-direccion">Dirección</label>
            <input id="con-direccion" type="text" value={datos.direccion} onChange={(e) => cambiar('direccion', e.target.value)} />
          </div>
          <div className="campo-completo">
            <label htmlFor="con-emergencia">Contacto de emergencia (nombre y teléfono)</label>
            <input id="con-emergencia" type="text" value={datos.contacto_emergencia} onChange={(e) => cambiar('contacto_emergencia', e.target.value)} />
          </div>
        </div>

        <h4 className="ventana-seccion">Licencia de conducción</h4>
        <div className="rejilla-campos">
          <div>
            <label htmlFor="con-licencia">Número de licencia *</label>
            <input id="con-licencia" type="text" value={datos.licencia_numero} onChange={(e) => cambiar('licencia_numero', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="con-categoria">Categoría *</label>
            <select id="con-categoria" value={datos.licencia_categoria} onChange={(e) => cambiar('licencia_categoria', e.target.value)}>
              <option value="C2">C2 · Buses y busetas de servicio público</option>
              <option value="C3">C3 · Vehículos articulados de servicio público</option>
              <option value="C1">C1 · Automóviles de servicio público (no apta para buses)</option>
              <option value="B1">B1 · Particular (no apta)</option>
              <option value="B2">B2 · Particular (no apta)</option>
              <option value="B3">B3 · Particular (no apta)</option>
            </select>
          </div>
          <div>
            <label htmlFor="con-vencimiento">Fecha de vencimiento *</label>
            <input id="con-vencimiento" type="date" value={datos.licencia_vencimiento} onChange={(e) => cambiar('licencia_vencimiento', e.target.value)} required />
          </div>
        </div>

        <h4 className="ventana-seccion">Operación</h4>
        <div className="rejilla-campos">
          <div>
            <label htmlFor="con-desplazamiento">Desplazamiento casa → patio (min) *</label>
            <input id="con-desplazamiento" type="number" min="0" max="300" value={datos.tiempo_desplazamiento} onChange={(e) => cambiar('tiempo_desplazamiento', e.target.value)} required />
          </div>
          {!esNuevo && (
            <label className="casilla">
              <input type="checkbox" aria-label="Conductor activo" checked={datos.activo} onChange={(e) => cambiar('activo', e.target.checked)} />
              Activo (si no, queda en el conjunto de retirados)
            </label>
          )}
        </div>
        <p className="ayuda">El desplazamiento se usa para cualquier patio; en "Tiempos a patios" puede poner un tiempo distinto para un patio específico.</p>

        {error && <p className="mensaje-error">{error}</p>}

        <div className="ventana-botones">
          <button type="button" className="boton-secundario" onClick={alCerrar}>Cancelar</button>
          <button type="submit" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar conductor'}</button>
        </div>
      </form>
    </Ventana>
  );
}
