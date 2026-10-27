/**
 * Pantalla temporal para los módulos que aún no se han desarrollado.
 */
import { Link } from 'react-router-dom';
import Encabezado from '../components/Encabezado.jsx';

export default function EnConstruccion({ titulo }) {
  return (
    <div>
      <Encabezado />
      <main className="contenedor">
        <Link to="/" className="enlace-volver">← Volver al menú</Link>
        <h2>{titulo}</h2>
        <div className="panel">
          <p>Este módulo está en construcción.</p>
        </div>
      </main>
    </div>
  );
}
