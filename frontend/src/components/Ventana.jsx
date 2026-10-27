/**
 * Ventana emergente (popup) reutilizable.
 * Oscurece el fondo y muestra una caja blanca en el centro.
 *
 * Props:
 *  - titulo:    texto del encabezado de la ventana
 *  - icono:     (opcional) icono de Lucide que se muestra junto al título
 *  - ancho:     (opcional) ancho máximo en píxeles, por defecto 460
 *  - alCerrar:  función que se llama al presionar la X
 *  - children:  el contenido de la ventana (formulario, mensaje, botones...)
 */
import { X } from 'lucide-react';

export default function Ventana({ titulo, icono: Icono, ancho = 460, alCerrar, children }) {
  return (
    <div className="ventana-fondo">
      <div className="ventana" style={{ maxWidth: ancho }} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="ventana-encabezado">
          <h3>
            {Icono && <Icono size={20} />}
            {titulo}
          </h3>
          <button type="button" className="ventana-cerrar" onClick={alCerrar} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
