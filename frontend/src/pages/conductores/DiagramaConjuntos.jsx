/**
 * Diagrama de conjuntos (diagrama de Euler) de los conductores.
 *
 *   U (universo) contiene a N (no disponibles) y a D (disponibles), que no se tocan: N ∩ D = ∅
 *   Dentro de D está S (seleccionados) y dentro de S está A (asignados):  A ⊆ S ⊆ D ⊆ U
 *
 * Los tamaños de las figuras son fijos (es un esquema); las cantidades se escriben en cada conjunto.
 *
 * Props: resumen = filas de fn_resumen_conjuntos [{ simbolo, nombre, cantidad }]
 */
export default function DiagramaConjuntos({ resumen }) {
  const cantidad = (simbolo) => {
    const fila = resumen.find((r) => r.simbolo === simbolo);
    return fila ? fila.cantidad : 0;
  };

  return (
    <svg className="diagrama-conjuntos" viewBox="0 0 760 300" role="img"
      aria-label={`Diagrama de conjuntos: universo ${cantidad('U')}, no disponibles ${cantidad('N')}, disponibles ${cantidad('D')}, seleccionados ${cantidad('S')}, asignados ${cantidad('A')}`}>
      {/* U: universo */}
      <rect x="8" y="8" width="744" height="284" rx="18" className="conjunto-u" />
      <text x="26" y="34" className="conjunto-titulo">U · Universo de conductores ({cantidad('U')})</text>

      {/* N: no disponibles */}
      <ellipse cx="196" cy="168" rx="160" ry="108" className="conjunto-n" />
      <text x="196" y="118" textAnchor="middle" className="conjunto-titulo">N · No disponibles ({cantidad('N')})</text>
      <text x="196" y="150" textAnchor="middle" className="conjunto-detalle">
        R {cantidad('R')} · I {cantidad('I')} · V {cantidad('V')} · P {cantidad('P')}
      </text>
      <text x="196" y="172" textAnchor="middle" className="conjunto-detalle">
        Su {cantidad('Su')} · L {cantidad('L')} · C {cantidad('C')} · O {cantidad('O')}
      </text>
      <text x="196" y="206" textAnchor="middle" className="conjunto-nota">N = R ∪ I ∪ V ∪ P ∪ Su ∪ L ∪ C ∪ O</text>

      {/* D: disponibles, S: seleccionados, A: asignados */}
      <ellipse cx="548" cy="168" rx="190" ry="118" className="conjunto-d" />
      <text x="548" y="74" textAnchor="middle" className="conjunto-titulo">D · Disponibles ({cantidad('D')})</text>
      <text x="548" y="92" textAnchor="middle" className="conjunto-nota">D = U − N</text>

      <circle cx="560" cy="186" r="80" className="conjunto-s" />
      <text x="560" y="134" textAnchor="middle" className="conjunto-titulo">S · Seleccionados ({cantidad('S')})</text>

      <circle cx="560" cy="204" r="46" className="conjunto-a" />
      <text x="560" y="200" textAnchor="middle" className="conjunto-titulo conjunto-titulo-claro">A · Asignados</text>
      <text x="560" y="220" textAnchor="middle" className="conjunto-titulo conjunto-titulo-claro">{cantidad('A')}</text>
    </svg>
  );
}
