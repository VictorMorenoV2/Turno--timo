/**
 * Programador de conductores.
 *
 * IDEA GENERAL
 * ------------
 * 1. Cada bus de la solución definitiva trabaja todo el día (por ejemplo de 05:00 a 21:00),
 *    más de lo que puede trabajar una persona. Por eso el día de cada bus se divide en TRAMOS:
 *    grupos de viajes seguidos que un conductor puede hacer de una sola vez.
 *    El cambio de conductor (relevo) se hace en la cabecera, entre dos viajes.
 *
 * 2. Cada tramo incluye:
 *      alistamiento (revisión del bus) + desplazamiento patio → cabecera (tiempo en vacío)
 *      + los viajes + desplazamiento cabecera → patio (tiempo en vacío)
 *
 * 3. Los tramos se reparten entre los conductores SELECCIONADOS (conjunto S) respetando:
 *      - jornada máxima de trabajo en el día
 *      - conducción continua máxima (sin una pausa de al menos 15 minutos)
 *      - descanso mínimo entre dos tramos (turno partido)
 *      - número máximo de tramos por conductor
 *      - amplitud máxima (desde que empieza su primer tramo hasta que termina el último)
 *      - desplazamiento máximo de la casa del conductor al patio
 *      - un conductor trabaja en un solo patio durante el día
 *      - un conductor no puede estar en dos tramos al mismo tiempo
 *
 * 4. Primero se hace un reparto "goloso" (greedy) y luego se mejora con recocido simulado,
 *    igual que en la programación de buses. Puede quedar algún viaje sin conductor.
 *
 * FUNCIÓN DE COSTO (mientras más bajo, mejor)
 *   +  100 por cada viaje sin conductor
 *   + 2000 por cada bus que no tiene ningún conductor
 *   +   30 por cada conductor usado (se prefiere dejar conductores de reserva)
 *   +    1 por cada minuto de desplazamiento casa-patio (ida y regreso)
 */

const PESOS = {
  viajeSinConductor: 100,
  busSinConductor: 2000,
  conductorUsado: 30,
  minutoDesplazamiento: 1,
};

// Si entre dos viajes hay al menos esta espera, el conductor descansa y se reinicia la conducción continua
const PAUSA_QUE_DESCANSA = 15;

// "05:30" -> 330 minutos
function aMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

// 330 -> "05:30"
function aHora(minutos) {
  const total = ((Math.round(minutos) % 1440) + 1440) % 1440;
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}

// Los viajes de un bus vienen como texto "05:00-06:00"
function leerViajes(bus) {
  return bus.viajes
    .map((texto) => {
      const [salida, llegada] = texto.split('-');
      const inicio = aMinutos(salida);
      let fin = aMinutos(llegada);
      if (fin < inicio) fin += 1440; // el viaje termina después de medianoche
      return { texto, inicio, fin };
    })
    .sort((a, b) => a.inicio - b.inicio);
}

// Mayor cantidad de minutos manejando seguidos (las esperas cortas cuentan como conducción)
function conduccionContinua(viajes) {
  let maximo = 0;
  let racha = 0;
  let finAnterior = null;
  for (const v of viajes) {
    if (finAnterior !== null) {
      const espera = v.inicio - finAnterior;
      racha = espera >= PAUSA_QUE_DESCANSA ? 0 : racha + espera;
    }
    racha += v.fin - v.inicio;
    maximo = Math.max(maximo, racha);
    finAnterior = v.fin;
  }
  return maximo;
}

/**
 * Paso 1: divide el día de cada bus en tramos.
 * Un tramo no puede pasar de (jornada máxima / tramos por conductor) minutos de trabajo,
 * así un conductor puede hacer varios tramos sin pasarse de la jornada.
 */
function construirTramos(buses, p) {
  const limiteTramo = Math.floor(p.jornada_maxima / p.tramos_por_conductor);
  const tramos = [];

  for (const bus of buses) {
    const vacio = Math.round(bus.minutosVacio / 2); // la mitad es la ida y la otra mitad el regreso
    const viajes = leerViajes(bus);
    const trabajo = (lista) => p.tiempo_alistamiento + vacio + (lista[lista.length - 1].fin - lista[0].inicio) + vacio;
    const cabe = (lista) => trabajo(lista) <= limiteTramo && conduccionContinua(lista) <= p.conduccion_continua;

    let actual = [];
    let numeroTramo = 0;

    const cerrarTramo = () => {
      numeroTramo += 1;
      tramos.push({
        id: tramos.length,
        bus: bus.numero,
        tramoBus: numeroTramo,
        patio: bus.patio,
        trayecto: bus.trayecto,
        inicio: actual[0].inicio - vacio - p.tiempo_alistamiento,
        fin: actual[actual.length - 1].fin + vacio,
        trabajo: trabajo(actual),
        conduccion: conduccionContinua(actual),
        viajes: actual.map((v) => v.texto),
      });
    };

    for (const viaje of viajes) {
      const prueba = [...actual, viaje];
      if (actual.length === 0 || cabe(prueba)) {
        actual = prueba;
      } else {
        cerrarTramo();
        actual = [viaje];
      }
    }
    if (actual.length > 0) cerrarTramo();
  }
  return tramos;
}

/**
 * Estimación de cuántos conductores se necesitan (sirve de guía al seleccionar).
 */
function estimar(buses, p) {
  const tramos = construirTramos(buses, p);
  const trabajoTotal = tramos.reduce((suma, t) => suma + t.trabajo, 0);
  const numeroBuses = new Set(buses.map((b) => b.numero)).size;
  const minimo100 = Math.max(Math.ceil(trabajoTotal / p.jornada_maxima), Math.ceil(tramos.length / p.tramos_por_conductor));
  const minimo50 = Math.max(Math.ceil(minimo100 / 2), Math.ceil(numeroBuses / p.tramos_por_conductor));
  return {
    tramos: tramos.length,
    trabajoTotal,
    totalViajes: tramos.reduce((suma, t) => suma + t.viajes.length, 0),
    buses: numeroBuses,
    minimo100,
    minimo50,
  };
}

/**
 * Paso 2 y 3: reparte los tramos entre los conductores seleccionados.
 *
 * datos.buses:        buses de la solución definitiva (detalle.buses)
 * datos.conductores:  [{ id, nombre, tiempos: { 'Nombre del patio': minutos } }]
 */
function programar(datos, p, iteraciones = 5000) {
  const reloj = Date.now();
  const tramos = construirTramos(datos.buses, p);
  const conductores = datos.conductores;
  const numerosBus = [...new Set(datos.buses.map((b) => b.numero))];

  // ¿Este conductor puede hacer todos estos tramos en el mismo día?
  function turnoValido(conductor, lista) {
    if (lista.length === 0) return true;
    if (lista.length > p.tramos_por_conductor) return false;

    const patio = lista[0].patio;
    if (lista.some((t) => t.patio !== patio)) return false; // un solo patio por día

    const desplazamiento = conductor.tiempos[patio];
    if (desplazamiento === undefined || desplazamiento > p.desplazamiento_maximo) return false;

    const orden = [...lista].sort((a, b) => a.inicio - b.inicio);
    let trabajo = 0;
    for (let i = 0; i < orden.length; i++) {
      trabajo += orden[i].trabajo;
      // no se cruzan y hay descanso suficiente entre un tramo y el siguiente
      if (i > 0 && orden[i].inicio - orden[i - 1].fin < p.descanso_entre_tramos) return false;
    }
    if (trabajo > p.jornada_maxima) return false;
    if (orden[orden.length - 1].fin - orden[0].inicio > p.amplitud_maxima) return false;
    return true;
  }

  // Costo de un reparto. asignacion[idTramo] = posición del conductor en el arreglo, o -1 si no tiene
  function evaluar(asignacion) {
    const porConductor = conductores.map(() => []);
    const busesConConductor = new Set();
    let viajesSin = 0;

    tramos.forEach((t) => {
      const c = asignacion[t.id];
      if (c === -1) {
        viajesSin += t.viajes.length;
      } else {
        porConductor[c].push(t);
        busesConConductor.add(t.bus);
      }
    });

    let usados = 0;
    let desplazamiento = 0;
    porConductor.forEach((lista, i) => {
      if (lista.length > 0) {
        usados += 1;
        desplazamiento += 2 * conductores[i].tiempos[lista[0].patio]; // ida y regreso a casa
      }
    });
    const busesSin = numerosBus.length - busesConConductor.size;

    const costo =
      PESOS.viajeSinConductor * viajesSin +
      PESOS.busSinConductor * busesSin +
      PESOS.conductorUsado * usados +
      PESOS.minutoDesplazamiento * desplazamiento;

    return { costo, viajesSin, busesSin, usados, desplazamiento, porConductor };
  }

  // ---------- Reparto inicial (greedy) ----------
  // Primero el primer tramo de cada bus (para que todos los buses tengan conductor) y luego el resto por hora.
  let asignacion = tramos.map(() => -1);
  const turnos = conductores.map(() => []);
  const orden = [...tramos].sort((a, b) => {
    const prioridadA = a.tramoBus === 1 ? 0 : 1;
    const prioridadB = b.tramoBus === 1 ? 0 : 1;
    return prioridadA - prioridadB || a.inicio - b.inicio;
  });

  for (const t of orden) {
    let elegido = -1;
    let mejorPuntaje = Infinity;
    conductores.forEach((c, i) => {
      if (!turnoValido(c, [...turnos[i], t])) return;
      // Se prefiere un conductor que ya trabaja (no suma uno nuevo) y que viva cerca del patio
      const puntaje = (turnos[i].length > 0 ? 0 : PESOS.conductorUsado) + 2 * c.tiempos[t.patio];
      if (puntaje < mejorPuntaje) {
        elegido = i;
        mejorPuntaje = puntaje;
      }
    });
    if (elegido !== -1) {
      asignacion[t.id] = elegido;
      turnos[elegido].push(t);
    }
  }

  // ---------- Mejora con recocido simulado ----------
  let actual = evaluar(asignacion);
  let mejor = { asignacion: [...asignacion], ...actual };
  let temperatura = 300;
  const enfriamiento = Math.pow(0.002, 1 / iteraciones);

  for (let i = 0; i < iteraciones && tramos.length > 0 && conductores.length > 0; i++) {
    const t = tramos[Math.floor(Math.random() * tramos.length)];
    const anterior = asignacion[t.id];
    // Nuevo dueño del tramo: otro conductor al azar o, pocas veces, nadie
    const nuevo = Math.random() < 0.1 ? -1 : Math.floor(Math.random() * conductores.length);
    if (nuevo === anterior) continue;

    const candidato = [...asignacion];
    candidato[t.id] = nuevo;

    if (nuevo !== -1) {
      const listaNuevo = actual.porConductor[nuevo];
      if (!turnoValido(conductores[nuevo], [...listaNuevo, t])) {
        // No cabe: se intenta un intercambio, uno de sus tramos pasa al dueño anterior (o queda sin conductor)
        if (listaNuevo.length === 0) continue;
        const u = listaNuevo[Math.floor(Math.random() * listaNuevo.length)];
        candidato[u.id] = anterior;
        if (!turnoValido(conductores[nuevo], [...listaNuevo.filter((x) => x.id !== u.id), t])) continue;
        if (anterior !== -1) {
          const listaAnterior = actual.porConductor[anterior].filter((x) => x.id !== t.id);
          if (!turnoValido(conductores[anterior], [...listaAnterior, u])) continue;
        }
      }
    }

    const resultado = evaluar(candidato);
    const diferencia = resultado.costo - actual.costo;
    if (diferencia <= 0 || Math.random() < Math.exp(-diferencia / temperatura)) {
      asignacion = candidato;
      actual = resultado;
      if (actual.costo < mejor.costo) {
        mejor = { asignacion: [...candidato], ...actual };
      }
    }
    temperatura *= enfriamiento;
  }

  // ---------- Armar el resultado ----------
  const nombreDe = (i) => (i === -1 ? null : conductores[i].nombre);
  const tramosSalida = tramos.map((t) => {
    const c = mejor.asignacion[t.id];
    return {
      ...t,
      horaInicio: aHora(t.inicio),
      horaFin: aHora(t.fin),
      conductorId: c === -1 ? null : conductores[c].id,
      conductor: nombreDe(c),
    };
  });

  const conductoresUsados = [];
  const sinAsignar = [];
  mejor.porConductor.forEach((lista, i) => {
    const c = conductores[i];
    if (lista.length === 0) {
      sinAsignar.push({ id: c.id, nombre: c.nombre });
      return;
    }
    const ordenados = [...lista].sort((a, b) => a.inicio - b.inicio);
    conductoresUsados.push({
      id: c.id,
      nombre: c.nombre,
      patio: ordenados[0].patio,
      desplazamiento: c.tiempos[ordenados[0].patio],
      trabajo: ordenados.reduce((suma, t) => suma + t.trabajo, 0),
      inicio: ordenados[0].inicio,
      fin: ordenados[ordenados.length - 1].fin,
      tramos: ordenados.map((t) => t.id),
    });
  });
  conductoresUsados.sort((a, b) => a.inicio - b.inicio);

  const viajesSinConductor = [];
  tramosSalida
    .filter((t) => t.conductorId === null)
    .forEach((t) => t.viajes.forEach((viaje) => viajesSinConductor.push({ bus: t.bus, trayecto: t.trayecto, viaje })));

  const totalViajes = tramos.reduce((suma, t) => suma + t.viajes.length, 0);
  const viajesCubiertos = totalViajes - mejor.viajesSin;
  const resumen = {
    totalViajes,
    viajesCubiertos,
    cobertura: totalViajes === 0 ? 0 : Math.round((10000 * viajesCubiertos) / totalViajes) / 100,
    totalBuses: numerosBus.length,
    busesConConductor: numerosBus.length - mejor.busesSin,
    conductoresUsados: mejor.usados,
    seleccionados: conductores.length,
    totalTramos: tramos.length,
    tramosSinConductor: tramosSalida.filter((t) => t.conductorId === null).length,
    minutosDesplazamiento: mejor.desplazamiento,
    costo: mejor.costo,
    tiempoMs: Date.now() - reloj,
  };

  // Filas para la tabla asignaciones_conductor (una por tramo asignado)
  const asignaciones = tramosSalida
    .filter((t) => t.conductorId !== null)
    .map((t) => ({
      conductor_id: t.conductorId,
      bus_numero: t.bus,
      patio: t.patio,
      trayecto: t.trayecto,
      tramo: t.tramoBus,
      inicio_min: t.inicio,
      fin_min: t.fin,
      viajes: t.viajes.length,
      minutos_trabajo: t.trabajo,
      minutos_conduccion: t.conduccion,
      minutos_desplazamiento: conductores.find((c) => c.id === t.conductorId).tiempos[t.patio],
    }));

  const detalle = {
    parametros: p,
    pesos: PESOS,
    resumen,
    tramos: tramosSalida,
    conductores: conductoresUsados,
    sinAsignar,
    viajesSinConductor,
  };

  return { resumen, detalle, asignaciones };
}

module.exports = { programar, estimar, construirTramos, PESOS };
