/**
 * Ayudas del Mini FMS: en qué estado está cada bus a una hora del día.
 *
 * Línea de tiempo de un bus:
 *   [en patio] → vacío hacia la ruta → viaje → (espera en cabecera) → viaje ... → regreso al patio → [en patio]
 */
import { aMinutos } from '../../utils/tiempo.js';

export const ESTADOS = {
  PATIO: 'En patio',
  VACIO_IDA: 'Vacío hacia la ruta',
  RUTA: 'En ruta',
  CABECERA: 'En cabecera (espera)',
  VACIO_REGRESO: 'Regresando al patio',
};

// Convierte los buses del detalle de la solución a minutos
export function prepararBuses(detalle) {
  return detalle.buses.map((bus) => ({
    ...bus,
    vacio: bus.minutosVacio / 2,
    viajesMin: bus.viajes.map((texto) => {
      const [salida, llegada] = texto.split('-');
      const inicio = aMinutos(salida);
      let fin = aMinutos(llegada);
      if (fin < inicio) fin += 1440;
      return { texto, inicio, fin };
    }),
  }));
}

/**
 * Estado de un bus a cierta hora (en minutos).
 * Devuelve { codigo, progreso (0 a 1), viaje (el viaje actual o el siguiente), indice }
 */
export function estadoBus(bus, hora) {
  const viajes = bus.viajesMin;
  const primera = viajes[0];
  const ultima = viajes[viajes.length - 1];
  const inicioServicio = primera.inicio - bus.vacio;
  const finServicio = ultima.fin + bus.vacio;

  if (hora < inicioServicio || hora >= finServicio) {
    return { codigo: 'PATIO', progreso: 0, viaje: hora < inicioServicio ? primera : null, indice: -1 };
  }
  if (hora < primera.inicio) {
    return { codigo: 'VACIO_IDA', progreso: (hora - inicioServicio) / (bus.vacio || 1), viaje: primera, indice: 0 };
  }
  if (hora >= ultima.fin) {
    return { codigo: 'VACIO_REGRESO', progreso: (hora - ultima.fin) / (bus.vacio || 1), viaje: null, indice: viajes.length };
  }
  for (let i = 0; i < viajes.length; i++) {
    const v = viajes[i];
    if (hora >= v.inicio && hora < v.fin) {
      return { codigo: 'RUTA', progreso: (hora - v.inicio) / (v.fin - v.inicio), viaje: v, indice: i };
    }
    if (hora < v.inicio) {
      return { codigo: 'CABECERA', progreso: 0, viaje: v, indice: i }; // esperando el siguiente viaje
    }
  }
  return { codigo: 'PATIO', progreso: 0, viaje: null, indice: -1 };
}

// "Portal Norte - Centro" -> ["Portal Norte", "Centro"]
export function extremosRuta(nombre) {
  const partes = nombre.split(/\s+-\s+|\s*–\s*/);
  if (partes.length >= 2) return [partes[0], partes[partes.length - 1]];
  return ['Inicio', 'Fin'];
}
