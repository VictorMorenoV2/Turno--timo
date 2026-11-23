/**
 * Funciones pequeñas para manejar horas y fechas (se usan en conductores y en el Mini FMS).
 */

// "05:30" -> 330 minutos
export function aMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

// 330 -> "05:30"
export function aHora(minutos) {
  const total = ((Math.round(minutos) % 1440) + 1440) % 1440;
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}

// 450 -> "7 h 30 min"
export function duracion(minutos) {
  const h = Math.floor(minutos / 60);
  const m = Math.round(minutos % 60);
  if (h === 0) return m + ' min';
  return m === 0 ? h + ' h' : h + ' h ' + m + ' min';
}

// Fecha (Date o texto) -> "AAAA-MM-DD" usando la hora local (sirve para los <input type="date">)
export function fechaInput(fecha) {
  const f = new Date(fecha);
  return f.getFullYear() + '-' + String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0');
}

// Hoy + n días en formato "AAAA-MM-DD"
export function fechaMasDias(dias) {
  const f = new Date();
  f.setDate(f.getDate() + dias);
  return fechaInput(f);
}

// Fecha -> "lun, 24 nov 2026"
export function formatearFecha(fecha) {
  return new Date(fecha).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
