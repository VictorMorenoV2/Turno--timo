/**
 * Submódulo 1: Mi información.
 * Muestra (solo lectura) los datos personales del usuario que inició sesión,
 * su rol y los permisos que tiene. Los datos vienen de fn_mi_informacion.
 */
import { useEffect, useState } from 'react';
import { peticion } from '../../api.js';

const TIPOS_DOCUMENTO = { CC: 'Cédula de ciudadanía', CE: 'Cédula de extranjería', PP: 'Pasaporte' };

// Muestra "—" cuando el dato no está registrado
function mostrar(valor) {
  return valor ? valor : '—';
}

function formatearFecha(fecha) {
  return fecha ? new Date(fecha).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '—';
}

export default function MiInformacion() {
  const [usuario, setUsuario] = useState(null);
  const [permisos, setPermisos] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    peticion('GET', '/usuarios/mi-informacion')
      .then((datos) => {
        setUsuario(datos.usuario);
        setPermisos(datos.permisos);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="mensaje-error">{error}</p>;
  if (!usuario) return <p className="texto-suave">Cargando...</p>;

  return (
    <div>
      <h3>Mi información</h3>
      <p className="texto-suave">Estos son sus datos registrados en el sistema. Solo se pueden consultar.</p>

      <h4 className="ventana-seccion">Datos personales</h4>
      <div className="ficha-datos">
        <div><span>Nombres</span><strong>{mostrar(usuario.nombres)}</strong></div>
        <div><span>Apellidos</span><strong>{mostrar(usuario.apellidos)}</strong></div>
        <div><span>Nombre completo</span><strong>{mostrar(usuario.nombre_completo)}</strong></div>
        <div><span>Tipo de documento</span><strong>{mostrar(TIPOS_DOCUMENTO[usuario.tipo_documento])}</strong></div>
        <div><span>Número de documento</span><strong className="dato">{mostrar(usuario.numero_documento)}</strong></div>
        <div><span>Fecha de nacimiento</span><strong className="dato">{formatearFecha(usuario.fecha_nacimiento)}</strong></div>
        <div><span>Correo electrónico</span><strong>{mostrar(usuario.correo)}</strong></div>
        <div><span>Celular</span><strong className="dato">{mostrar(usuario.celular)}</strong></div>
      </div>

      <h4 className="ventana-seccion">Datos de acceso</h4>
      <div className="ficha-datos">
        <div><span>Usuario</span><strong className="dato">{usuario.nombre_usuario}</strong></div>
        <div><span>Rol</span><strong>{mostrar(usuario.rol_nombre)}</strong></div>
        <div><span>Estado</span><strong>{usuario.activo ? 'Activo' : 'Inactivo'}</strong></div>
        <div><span>Registrado el</span><strong className="dato">{formatearFecha(usuario.creado_en)}</strong></div>
      </div>
      {usuario.rol_descripcion && <p className="ayuda">{usuario.rol_descripcion}</p>}

      <h4 className="ventana-seccion">Mis permisos</h4>
      <div className="lista-chips">
        {permisos.map((permiso) => (
          <span key={permiso.nombre} className="chip" title={permiso.modulo}>{permiso.nombre}</span>
        ))}
      </div>
    </div>
  );
}
