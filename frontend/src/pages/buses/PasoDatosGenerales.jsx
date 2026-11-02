/**
 * Paso 1: nombre, descripción y estado del cuadro.
 */
import { useEffect, useState } from 'react';
import { peticion } from '../../api.js';

export default function PasoDatosGenerales({ cuadroId, alGuardar }) {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [estado, setEstado] = useState('BORRADOR');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  // Si el cuadro ya existe, cargar sus datos
  useEffect(() => {
    if (!cuadroId) return;
    peticion('GET', '/cuadros/' + cuadroId)
      .then((cuadro) => {
        setNombre(cuadro.nombre);
        setDescripcion(cuadro.descripcion || '');
        setEstado(cuadro.estado);
      })
      .catch((err) => setError(err.message));
  }, [cuadroId]);

  async function guardar(evento) {
    evento.preventDefault();
    setError('');
    setMensaje('');

    try {
      let cuadro;
      if (cuadroId) {
        cuadro = await peticion('PUT', '/cuadros/' + cuadroId, { nombre, descripcion, estado });
      } else {
        cuadro = await peticion('POST', '/cuadros', { nombre, descripcion });
      }
      setMensaje('Cuadro guardado correctamente');
      alGuardar(cuadro);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={guardar} className="formulario">
      <h3>Paso 1 · Datos generales</h3>

      <label>Nombre del cuadro *</label>
      <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} required />

      <label>Descripción</label>
      <textarea rows="3" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />

      {cuadroId && (
        <>
          <label>Estado</label>
          <select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="BORRADOR">Borrador</option>
            <option value="TERMINADO">Terminado</option>
            {/* BLOQUEADO solo se asigna al confirmar la solución definitiva (paso 6) */}
            <option value="BLOQUEADO" disabled>Bloqueado (solución definitiva)</option>
          </select>
        </>
      )}

      {error && <p className="mensaje-error">{error}</p>}
      {mensaje && <p className="mensaje-ok">{mensaje}</p>}

      <div>
        <button type="submit">{cuadroId ? 'Guardar cambios' : 'Crear cuadro'}</button>
      </div>
    </form>
  );
}
