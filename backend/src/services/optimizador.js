/**
 * Optimizador de la programación de buses (Recocido Simulado / Simulated Annealing).
 *
 * IDEA GENERAL
 * ------------
 * Cada parámetro del cuadro tiene 3 valores: mínimo, óptimo y máximo.
 * El optimizador decide QUÉ VALOR usar (dentro del rango) para:
 *   - la frecuencia de cada franja horaria      (cada cuántos minutos sale un bus)
 *   - el tiempo de recorrido de cada trayecto    (minutos que dura un viaje)
 *   - el tiempo en vacío de cada patio-trayecto  (minutos del patio al trayecto)
 *
 * Con esos valores se arma la programación (viajes y buses) y se calcula un COSTO.
 * En cada iteración se cambia un valor al azar y se mira si el costo mejora.
 * Al principio se aceptan también cambios "malos" (para no quedarse atascado) y,
 * a medida que la "temperatura" baja, solo se aceptan los cambios buenos.
 *
 * FUNCIÓN DE COSTO (mientras más bajo, mejor)
 *   + 1000 por cada bus usado
 *   +    1 por cada minuto en vacío (salir del patio al trayecto y volver)
 *   +  120 por cada minuto que la frecuencia se aleja de la óptima, por cada hora de la franja
 *          (alejarse 2 minutos durante 4 horas pesa más que alejarse 2 minutos durante 1 hora)
 *   +    5 por cada minuto que el tiempo de recorrido se aleja del óptimo (por viaje)
 *   +    2 por cada minuto que el tiempo en vacío se aleja del óptimo (por bus)
 *   + 100000 por cada bus que no cabe en ningún patio (solución no factible)
 *
 * SUPUESTOS DEL MODELO
 *   - Cada trayecto es un recorrido de ida y vuelta que empieza y termina en su cabecera,
 *     así que un bus puede encadenar varios viajes del mismo trayecto.
 *   - Cada bus sale de un patio, trabaja en un solo trayecto y al final regresa al patio.
 *   - Un patio no puede aportar más buses de los que tiene.
 */

const PESOS = {
  bus: 1000,
  minutoVacio: 1,
  desvioFrecuencia: 120,
  desvioRecorrido: 5,
  desvioVacio: 2,
  busSinPatio: 100000,
};

// "05:30" -> 330 minutos
function aMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

// 330 -> "05:30"
function aHora(minutos) {
  const h = Math.floor(minutos / 60) % 24;
  const m = minutos % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

function numeroAleatorio(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/**
 * Convierte los datos del cuadro (como vienen de PostgreSQL) en un modelo fácil de usar.
 */
function prepararModelo({ patios, trayectos, tiemposVacio, frecuencias }) {
  const vacios = {};
  for (const v of tiemposVacio) {
    if (v.tiempo_optimo !== null) {
      vacios[v.patio_id + '-' + v.trayecto_id] = {
        min: v.tiempo_minimo, opt: v.tiempo_optimo, max: v.tiempo_maximo,
      };
    }
  }

  return {
    patios: patios.map((p) => ({ id: p.id, nombre: p.nombre, capacidad: p.cantidad_buses })),
    trayectos: trayectos.map((t) => ({
      id: t.id, nombre: t.nombre, min: t.tiempo_minimo, opt: t.tiempo_optimo, max: t.tiempo_maximo,
    })),
    franjas: frecuencias.map((f) => ({
      id: f.id,
      trayectoId: f.trayecto_id,
      trayecto: f.trayecto,
      inicio: aMinutos(f.hora_inicio),
      fin: aMinutos(f.hora_fin),
      min: f.frecuencia_minima, opt: f.frecuencia_optima, max: f.frecuencia_maxima,
    })),
    vacios,
  };
}

/**
 * Lista de todas las variables que el optimizador puede mover.
 * Cada variable tiene una clave, su rango y su valor óptimo.
 */
function listarVariables(modelo) {
  const variables = [];
  for (const f of modelo.franjas) variables.push({ clave: 'f' + f.id, min: f.min, opt: f.opt, max: f.max });
  for (const t of modelo.trayectos) variables.push({ clave: 't' + t.id, min: t.min, opt: t.opt, max: t.max });
  for (const [par, v] of Object.entries(modelo.vacios)) variables.push({ clave: 'v' + par, min: v.min, opt: v.opt, max: v.max });
  return variables;
}

/**
 * Arma la programación con los valores elegidos y calcula su costo.
 * Si "conDetalle" es true, también devuelve los buses y viajes para guardarlos.
 */
function evaluar(modelo, valores, conDetalle = false) {
  // 1. Generar los viajes de cada franja con la frecuencia elegida
  const viajesPorTrayecto = {};
  for (const t of modelo.trayectos) viajesPorTrayecto[t.id] = [];

  for (const f of modelo.franjas) {
    const frecuencia = valores['f' + f.id];
    const duracion = valores['t' + f.trayectoId];
    for (let salida = f.inicio; salida < f.fin; salida += frecuencia) {
      viajesPorTrayecto[f.trayectoId].push({ salida, llegada: salida + duracion });
    }
  }

  // 2. Asignar buses a los viajes de cada trayecto: un viaje lo toma el primer bus libre;
  //    si no hay ninguno libre, entra un bus nuevo.
  const buses = [];
  for (const t of modelo.trayectos) {
    const viajes = viajesPorTrayecto[t.id].sort((a, b) => a.salida - b.salida);
    const busesTrayecto = [];
    for (const viaje of viajes) {
      let bus = busesTrayecto.find((b) => b.libreDesde <= viaje.salida);
      if (!bus) {
        bus = { trayectoId: t.id, trayecto: t.nombre, libreDesde: 0, viajes: [] };
        busesTrayecto.push(bus);
      }
      bus.viajes.push(viaje);
      bus.libreDesde = viaje.llegada;
    }
    buses.push(...busesTrayecto);
  }

  // 3. Asignar cada bus al patio con menor tiempo en vacío que todavía tenga cupo
  const usados = {};
  for (const p of modelo.patios) usados[p.id] = 0;
  let minutosVacio = 0;
  let busesSinPatio = 0;
  let desvioVacio = 0;

  for (const bus of buses) {
    let mejorPatio = null;
    let mejorTiempo = Infinity;
    for (const p of modelo.patios) {
      const tiempo = valores['v' + p.id + '-' + bus.trayectoId];
      if (tiempo !== undefined && usados[p.id] < p.capacidad && tiempo < mejorTiempo) {
        mejorPatio = p;
        mejorTiempo = tiempo;
      }
    }
    if (mejorPatio) {
      usados[mejorPatio.id] += 1;
      bus.patioId = mejorPatio.id;
      bus.patio = mejorPatio.nombre;
      bus.minutosVacio = mejorTiempo * 2; // salir del patio y regresar
      minutosVacio += bus.minutosVacio;
      desvioVacio += Math.abs(mejorTiempo - modelo.vacios[mejorPatio.id + '-' + bus.trayectoId].opt);
    } else {
      busesSinPatio += 1;
      bus.patio = 'SIN PATIO';
      bus.minutosVacio = 0;
    }
  }

  // 4. Penalizaciones por alejarse de los valores óptimos
  let desvioFrecuencia = 0;
  for (const f of modelo.franjas) {
    const horasFranja = (f.fin - f.inicio) / 60;
    desvioFrecuencia += Math.abs(valores['f' + f.id] - f.opt) * horasFranja;
  }

  let desvioRecorrido = 0;
  let totalViajes = 0;
  for (const t of modelo.trayectos) {
    const cantidad = viajesPorTrayecto[t.id].length;
    totalViajes += cantidad;
    desvioRecorrido += Math.abs(valores['t' + t.id] - t.opt) * cantidad;
  }

  const costo =
    PESOS.bus * buses.length +
    PESOS.minutoVacio * minutosVacio +
    PESOS.desvioFrecuencia * desvioFrecuencia +
    PESOS.desvioRecorrido * desvioRecorrido +
    PESOS.desvioVacio * desvioVacio +
    PESOS.busSinPatio * busesSinPatio;

  const resultado = { costo, busesUsados: buses.length, totalViajes, minutosVacio, busesSinPatio };
  if (!conDetalle) return resultado;

  // Detalle para mostrar en pantalla y guardar en la tabla "soluciones"
  resultado.detalle = {
    costos: {
      buses: PESOS.bus * buses.length,
      vacio: PESOS.minutoVacio * minutosVacio,
      desvioFrecuencia: PESOS.desvioFrecuencia * desvioFrecuencia,
      desvioRecorrido: PESOS.desvioRecorrido * desvioRecorrido,
      desvioVacio: PESOS.desvioVacio * desvioVacio,
      busesSinPatio: PESOS.busSinPatio * busesSinPatio,
    },
    busesSinPatio,
    franjas: modelo.franjas.map((f) => ({
      trayecto: f.trayecto,
      inicio: aHora(f.inicio),
      fin: aHora(f.fin),
      minima: f.min, optima: f.opt, maxima: f.max,
      elegida: valores['f' + f.id],
    })),
    trayectos: modelo.trayectos.map((t) => ({
      nombre: t.nombre,
      minimo: t.min, optimo: t.opt, maximo: t.max,
      elegido: valores['t' + t.id],
      viajes: viajesPorTrayecto[t.id].length,
      buses: buses.filter((b) => b.trayectoId === t.id).length,
    })),
    patios: modelo.patios.map((p) => ({ nombre: p.nombre, capacidad: p.capacidad, usados: usados[p.id] })),
    buses: buses.map((b, i) => ({
      numero: i + 1,
      trayecto: b.trayecto,
      patio: b.patio,
      minutosVacio: b.minutosVacio,
      viajes: b.viajes.map((v) => aHora(v.salida) + '-' + aHora(v.llegada)),
      primeraSalida: aHora(b.viajes[0].salida),
      ultimaLlegada: aHora(b.viajes[b.viajes.length - 1].llegada),
    })),
  };
  return resultado;
}

/**
 * Ejecuta el recocido simulado.
 *
 * alIterar(lote)       se llama cada cierto número de iteraciones con [{numero, costo_actual, mejor_costo}]
 * alMejorar(solucion)  se llama cuando se encuentra una mejor solución que vale la pena guardar
 */
async function optimizar(datos, totalIteraciones, { alIterar, alMejorar }) {
  const modelo = prepararModelo(datos);
  const variables = listarVariables(modelo);

  // Solución inicial: todos los parámetros en su valor óptimo
  let actual = {};
  for (const v of variables) actual[v.clave] = v.opt;
  let costoActual = evaluar(modelo, actual).costo;

  let mejor = { ...actual };
  let mejorCosto = costoActual;
  let mejorIteracion = 0; // iteración en la que se encontró la mejor solución
  let ultimoGuardado = Infinity;

  // Guarda la solución inicial (iteración 0)
  await alMejorar({ iteracion: 0, ...evaluar(modelo, mejor, true) });
  ultimoGuardado = mejorCosto;

  // Temperatura: empieza alta y baja poco a poco hasta casi cero
  const temperaturaInicial = 2000;
  const enfriamiento = Math.pow(0.001, 1 / totalIteraciones);
  let temperatura = temperaturaInicial;

  let lote = [];
  for (let i = 1; i <= totalIteraciones; i++) {
    // Vecino: cambiar UNA variable al azar (casi siempre ±1, a veces un salto aleatorio)
    const variable = variables[Math.floor(Math.random() * variables.length)];
    const candidato = { ...actual };
    if (Math.random() < 0.2) {
      candidato[variable.clave] = numeroAleatorio(variable.min, variable.max);
    } else {
      const paso = Math.random() < 0.5 ? -1 : 1;
      candidato[variable.clave] = Math.min(variable.max, Math.max(variable.min, actual[variable.clave] + paso));
    }

    const costoCandidato = evaluar(modelo, candidato).costo;
    const diferencia = costoCandidato - costoActual;

    // Se acepta si es mejor, o si es peor con una probabilidad que depende de la temperatura
    if (diferencia <= 0 || Math.random() < Math.exp(-diferencia / temperatura)) {
      actual = candidato;
      costoActual = costoCandidato;
    }

    if (costoActual < mejorCosto) {
      mejor = { ...actual };
      mejorCosto = costoActual;
      mejorIteracion = i;
      // Para no guardar cientos de soluciones casi iguales, solo se guarda si mejora al menos 0,5 %
      if (mejorCosto <= ultimoGuardado * 0.995) {
        await alMejorar({ iteracion: i, ...evaluar(modelo, mejor, true) });
        ultimoGuardado = mejorCosto;
      }
    }

    temperatura *= enfriamiento;
    lote.push({ numero: i, costo_actual: costoActual, mejor_costo: mejorCosto });

    // Cada 50 iteraciones se envía el lote (para la gráfica) y se libera el servidor un momento
    if (lote.length === 50 || i === totalIteraciones) {
      await alIterar(lote);
      lote = [];
      await new Promise((resolver) => setImmediate(resolver));
    }
  }

  // La mejor solución final siempre queda guardada
  if (mejorCosto < ultimoGuardado) {
    await alMejorar({ iteracion: mejorIteracion, ...evaluar(modelo, mejor, true) });
  }

  return { mejorCosto };
}

module.exports = { optimizar, evaluar, prepararModelo, PESOS };
