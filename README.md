# Turno Óptimo — Sistema de Control de Flota Terrestre

Sistema de control de flota terrestre que se desarrolla bajo el emprendimiento Turno Óptimo, como parte de la práctica profesional por emprendimiento.

Práctica profesional de Ingeniería de Sistemas (2026).

## Módulos

| # | Módulo | Estado |
|---|---|---|
| 1 | Administración de Usuarios | Funcional (mi información, listado de usuarios, roles y permisos) |
| 2 | Programación de Buses | Funcional (tablas auxiliares, cuadros, optimización y selección de solución) |
| 3 | Programación de Conductores | Funcional (tablas auxiliares de conductores, teoría de conjuntos, asignación con reglas de trabajo y confirmación) |
| 4 | Mini FMS | Funcional (mapa sinóptico, Gantt con reloj de simulación y estado de cada bus) |

## Tecnologías

- **Base de datos:** PostgreSQL 18 (base `turno_optimo`, puerto 5433). Toda la lógica de datos vive en funciones `fn_...`
- **Backend:** Node.js + Express + `pg`. Solo recibe la petición, llama a la función de PostgreSQL y devuelve el resultado. Usa JWT para la sesión.
  Los dos algoritmos de optimización (recocido simulado) corren en Node: `backend/src/services/`
- **Frontend:** React + Vite + React Router, íconos Lucide y gráficas SVG hechas a mano (líneas, Gantt, conjuntos y mapa sinóptico)

## Cómo funciona una petición

```
Pantalla (React)  →  Backend (Express)  →  PostgreSQL
                     SELECT * FROM fn_guardar_patio(...)
                                             ↳ valida los datos (RAISE EXCEPTION)
                                             ↳ guarda en la tabla patios
```

Si la función de PostgreSQL rechaza los datos, el backend devuelve su mensaje
de error (400) y la pantalla lo muestra.

## Funciones en PostgreSQL

Se pueden ver en pgAdmin: `turno_optimo → Schemas → public → Functions`.

| Tema | Funciones |
|---|---|
| Usuarios | `fn_login`, `fn_registrar_usuario`, `fn_restablecer_contrasena`, `fn_cambiar_contrasena`, `fn_validar_contrasena` |
| Administración de usuarios | `fn_mi_informacion`, `fn_listar_usuarios`, `fn_actualizar_usuario` |
| Roles y permisos | `fn_usuario_tiene_permiso`, `fn_permisos_usuario`, `fn_listar_roles`, `fn_listar_permisos`, `fn_listar_rol_permisos`, `fn_guardar_permisos_rol` |
| Cuadros | `fn_listar_cuadros`, `fn_obtener_cuadro`, `fn_crear_cuadro`, `fn_actualizar_cuadro`, `fn_eliminar_cuadro`, `fn_copiar_cuadro` |
| Patios | `fn_listar_patios`, `fn_guardar_patio`, `fn_eliminar_patio` |
| Trayectos | `fn_listar_trayectos`, `fn_guardar_trayecto`, `fn_guardar_tiempos_trayecto`, `fn_eliminar_trayecto` |
| Tiempos en vacío | `fn_listar_tiempos_vacio`, `fn_guardar_tiempo_vacio` |
| Frecuencias | `fn_listar_frecuencias`, `fn_crear_frecuencia`, `fn_eliminar_frecuencia` |
| Tablas auxiliares | `fn_aux_listar_*`, `fn_aux_guardar_*`, `fn_aux_eliminar_*`, `fn_aux_crear_frecuencia` |
| Importar a un cuadro | `fn_importar_patios`, `fn_importar_trayectos`, `fn_importar_tiempos_vacio` |
| Optimización | `fn_validar_cuadro`, `fn_iniciar_corrida`, `fn_guardar_iteraciones`, `fn_guardar_solucion`, `fn_terminar_corrida`, `fn_listar_corridas`, `fn_obtener_corrida`, `fn_listar_iteraciones`, `fn_listar_soluciones`, `fn_obtener_solucion`, `fn_confirmar_solucion`, `fn_marcar_corridas_interrumpidas` |
| Bloqueo del cuadro | `fn_verificar_cuadro_editable`, `fn_estado_bloqueo`, `fn_listar_cuadros_bloqueados`, triggers `trg_proteger_*` |
| Conductores | `fn_listar_conductores`, `fn_guardar_conductor`, `fn_eliminar_conductor`, `fn_listar_tiempos_conductor`, `fn_guardar_tiempo_conductor` |
| Novedades | `fn_listar_novedades`, `fn_crear_novedad`, `fn_eliminar_novedad` |
| Conjuntos de conductores | `fn_c_universo`, `fn_c_inactivos`, `fn_c_con_novedad`, `fn_c_licencia_vencida`, `fn_c_licencia_no_apta`, `fn_c_ocupados`, `fn_c_no_disponibles` (unión), `fn_c_disponibles` (diferencia), `fn_conjuntos_conductores`, `fn_resumen_conjuntos` |
| Programación de conductores | `fn_listar_cuadros_para_conductores`, `fn_crear_programacion`, `fn_actualizar_programacion`, `fn_eliminar_programacion`, `fn_listar_programaciones`, `fn_obtener_programacion`, `fn_validar_parametros_conductores`, `fn_guardar_seleccion`, `fn_datos_conductores_programacion`, `fn_guardar_resultado_programacion`, `fn_limpiar_resultado_programacion`, `fn_verificar_programacion_editable`, `fn_confirmar_programacion` |
| Bloqueo de la programación | triggers `trg_proteger_programacion`, `trg_proteger_seleccion`, `trg_proteger_asignaciones` |
| Mini FMS | `fn_fms_listar`, `fn_fms_asignaciones` |
| Ayuda | `fn_validar_tres_valores` (mínimo <= óptimo <= máximo) |

## Estructura de carpetas

```
turno-optimo/
├── backend/
│   ├── .env                       Datos de conexión a PostgreSQL
│   └── src/
│       ├── server.js              Inicia la API, registra las rutas y maneja los errores de PostgreSQL
│       ├── db.js                  Conexión a PostgreSQL
│       ├── middleware/            Verificación de sesión (token) y de permisos
│       ├── routes/                Cada ruta llama a una función fn_... de PostgreSQL
│       └── services/              Algoritmos: optimizador.js (buses) y programadorConductores.js (conductores)
└── frontend/src/
    ├── App.jsx                    Pantallas de la aplicación
    ├── api.js                     Funciones para llamar al backend
    ├── components/                Encabezado y protección de rutas
    ├── utils/tiempo.js            Ayudas para horas y fechas
    └── pages/
        ├── Login.jsx
        ├── Menu.jsx               Las 4 tarjetas principales
        ├── usuarios/              Módulo Administración de Usuarios
        ├── buses/                 Módulo Programación de Buses
        ├── conductores/           Módulo Programación de Conductores
        └── fms/                   Módulo Mini FMS
```

## Modelo de datos (Programación de Buses)

```
usuarios ──< cuadros ──< patios ──────┐
                    └──< trayectos ──< tiempos_vacio (patio + trayecto)
                               └────< frecuencias (por franja horaria)
```

Todos los tiempos y frecuencias usan **3 variables: mínimo, óptimo y máximo**
(en minutos), con la regla `mínimo <= óptimo <= máximo`.

## Modelo de datos (Programación de Conductores)

```
conductores ──< conductor_novedades      (incapacidad, vacaciones, permiso o suspensión, con fechas)
            └──< conductor_tiempos_patio (minutos de la casa del conductor a cada patio auxiliar)

cuadros (bloqueado) ──< programaciones_conductores (fecha de operación, reglas y resultado)
                               ├──< programacion_seleccion (conjunto S: conductores seleccionados)
                               └──< asignaciones_conductor (conjunto A: tramos de cada conductor)
```

## Cómo ejecutar

1. Instalar dependencias (solo la primera vez):
   ```bash
   npm run instalar
   ```
2. Revisar los datos de conexión en `backend/.env` (puerto y contraseña de PostgreSQL).
3. En una terminal iniciar el backend y en otra el frontend:
   ```bash
   npm run backend
   ```
   ```bash
   npm run frontend
   ```
4. Abrir http://localhost:5173 e ingresar con un usuario de la tabla `usuarios`.

## Inicio de sesión

El login se valida en PostgreSQL con `fn_login` contra la tabla `usuarios`.
Pueden ingresar los usuarios **activos** que tengan un **rol** asignado;
los que no tienen rol reciben el mensaje "Su usuario no tiene un rol asignado. Contacte al administrador".

La pantalla de login tiene tres botones:

- **Ingresar**: inicia sesión (token JWT de 8 horas).
- **Registrarse**: ventana con nombres, apellidos, documento, fecha de nacimiento, correo, celular, usuario y contraseña. Se guarda con `fn_registrar_usuario`, que valida mayoría de edad, formato de correo y celular, contraseña segura (8+ caracteres con letras y números) y que usuario, correo y documento no estén repetidos. El usuario queda con el rol **Usuario registrado** (solo ve su información) hasta que el administrador le asigne su rol real.
- **¿Olvidó su contraseña?**: ventana donde el usuario confirma su identidad con usuario + correo + número de documento y escribe una contraseña nueva (`fn_restablecer_contrasena`).

Al **cerrar sesión** se muestra una ventana de confirmación.

### Cambiar una contraseña

Las contraseñas se guardan cifradas, por eso **no se deben editar directamente en la tabla**.
En pgAdmin, abrir el Query Tool sobre la base `turno_optimo` y ejecutar:

```sql
SELECT fn_cambiar_contrasena('admin', 'NuevaContraseña');
```

## Roles y permisos

Tablas: `roles`, `permisos` (catálogo) y `rol_permisos` (qué permisos tiene cada rol).
Cada usuario tiene un `rol_id`. El backend revisa el permiso **en PostgreSQL en cada petición**
(`fn_usuario_tiene_permiso`), así que un cambio de permisos aplica de inmediato.

| Permiso | Admin | Usuario general | Prog. buses | Prog. conductores | Ejecutor FMS | Usuario registrado |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Ver mi información | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Ver listado de usuarios | ✓ | ✓ | | | | |
| Editar usuarios (rol y estado) | ✓ | ✓ | | | | |
| Editar roles y permisos | ✓ | | | | | |
| Programación de Buses | ✓ | ✓ | ✓ | | | |
| Programación de Conductores | ✓ | ✓ | | ✓ | | |
| Mini FMS | ✓ | ✓ | | | ✓ | |

Reglas de seguridad (validadas en PostgreSQL):

- Nadie puede cambiar su propio rol ni desactivarse.
- Solo quien tiene "Editar roles y permisos" puede asignar o quitar el rol Administrador.
- El rol Administrador no puede perder el permiso "Editar roles y permisos".

### Módulo Administración de Usuarios

1. **Mi información**: datos personales del usuario que inició sesión, su rol y sus permisos (solo lectura).
2. **Listado de usuarios**: tabla con buscador; quien tiene "Editar usuarios" cambia el rol y el estado.
3. **Roles y permisos**: permisos de cada rol; solo el Administrador los puede modificar (el Usuario general los ve en modo consulta).

## Tablas auxiliares

Catálogos maestros (`aux_patios`, `aux_trayectos`, `aux_tiempos_vacio`, `aux_frecuencias`) que cualquier cuadro
puede reutilizar. Desde los pasos **Patios** y **Trayectos** del cuadro se pueden importar: los datos se **copian**
al cuadro (también los tiempos de recorrido, las frecuencias y los tiempos en vacío que correspondan), así que
editarlos dentro del cuadro no cambia las tablas auxiliares. También se puede seguir creando todo desde cero.

## Solución del cuadro (paso 6)

1. `fn_validar_cuadro` revisa que el cuadro esté completo.
2. El optimizador (`backend/src/services/optimizador.js`, **recocido simulado**) decide, para cada parámetro,
   qué valor usar entre su mínimo y su máximo: frecuencia de cada franja, tiempo de recorrido de cada trayecto
   y tiempo en vacío de cada patio-trayecto.
3. Con esos valores arma los viajes, asigna buses (un bus encadena viajes de su trayecto) y los ubica en el
   patio con menor tiempo en vacío que tenga cupo. Calcula un **costo**:

| Concepto | Costo |
|---|---|
| Cada bus usado | 1000 |
| Cada minuto en vacío (ida y regreso al patio) | 1 |
| Cada minuto que la frecuencia se aleja de la óptima, por hora de franja | 120 |
| Cada minuto que el tiempo de recorrido se aleja del óptimo, por viaje | 5 |
| Cada minuto que el tiempo en vacío se aleja del óptimo, por bus | 2 |
| Cada bus que no cabe en ningún patio | 100000 |

4. Cada iteración se guarda (`corrida_iteraciones`) para la gráfica de líneas, y cada mejora de al menos
   0,5 % se guarda como una solución (`soluciones`). La pantalla muestra el tiempo procesando y el avance en vivo.
5. El usuario ve cada solución en detalle, con su **diagrama de Gantt** (eje X: horas del día; eje Y: cada
   servicio con una fila por bus, sus viajes y sus recorridos en vacío), y **confirma** una como definitiva.

## Solución definitiva y bloqueo del cuadro

Al confirmar la solución (`fn_confirmar_solucion`) el cuadro queda en estado **BLOQUEADO** y se guarda quién y
cuándo lo confirmó (`cuadros.bloqueado_por`, `cuadros.bloqueado_en`).

- Unos **triggers** en `cuadros`, `patios`, `trayectos`, `tiempos_vacio` y `frecuencias` rechazan cualquier
  cambio a un cuadro bloqueado, venga de la pantalla, de la API o de pgAdmin. Tampoco se puede eliminar,
  volver a optimizar ni confirmar otra solución.
- En pantalla los pasos 1 a 5 quedan en modo solo lectura y el cuadro abre directamente en su solución.
- Los cuadros bloqueados quedan disponibles para el módulo **Programación de Conductores**
  (`fn_listar_cuadros_bloqueados`), al que se pasa con el botón "Continuar a Programación de Conductores".

## Copiar un cuadro

Cualquier cuadro se puede copiar, también uno **bloqueado**: botón **Copiar** en la lista de cuadros o
**Crear una copia editable** en el aviso de bloqueo del editor. La ventana pide el nombre de la copia
(por defecto "Copia de ...") y su descripción.

`fn_copiar_cuadro` crea el cuadro nuevo en **BORRADOR** y, en una sola transacción, copia:

- Los patios y la cantidad de buses de cada uno.
- Los trayectos con su distancia y sus tiempos de recorrido.
- Los tiempos en vacío y las frecuencias, apuntando a los patios y trayectos **de la copia**
  (la función guarda qué id nuevo le tocó a cada patio y trayecto).

No se copian las optimizaciones, las soluciones, la solución definitiva, el bloqueo ni las programaciones de
conductores, así la copia se puede editar y volver a optimizar sin afectar el cuadro original.
La copia debe tener un nombre diferente al del cuadro original. Al crearla se abre en el editor, en el paso 1.

## Programación de Conductores

**Tablas auxiliares de conductores** (botón "Tablas auxiliares"):

- **Conductores**: nombres, documento, fecha de nacimiento (edad), celular, correo, dirección, contacto de
  emergencia, licencia (número, categoría y vencimiento), tiempo de desplazamiento de la casa al patio y estado.
- **Novedades**: incapacidades, vacaciones, permisos y suspensiones con fecha de inicio y fin.
- **Tiempos a patios**: minutos de la casa de cada conductor a cada patio auxiliar. Si no hay un tiempo
  específico se usa el tiempo general del conductor.

Una **programación** se hace sobre un **cuadro bloqueado** (con su solución definitiva) para una **fecha de
operación**. El editor tiene 3 pasos:

1. **Datos y reglas**: fecha y reglas de trabajo (`fn_validar_parametros_conductores`).
2. **Conjuntos y selección**: diagrama de conjuntos y selección de los conductores.
3. **Programación**: cálculo, revisión de las reglas, Gantt de los conductores, Gantt de los buses con el
   conductor de cada viaje y confirmación.

### Teoría de conjuntos

Cada conjunto es una función de PostgreSQL que devuelve los id de sus conductores:

| Símbolo | Conjunto | Función |
|---|---|---|
| U | Universo: todos los conductores | `fn_c_universo` |
| R | Retirados (inactivos) | `fn_c_inactivos` |
| I, V, P, Su | Con incapacidad, vacaciones, permiso o suspensión en la fecha | `fn_c_con_novedad` |
| L | Licencia vencida en la fecha | `fn_c_licencia_vencida` |
| C | Licencia que no sirve para bus (distinta de C2 y C3) | `fn_c_licencia_no_apta` |
| O | Ocupados en otra programación confirmada de la misma fecha | `fn_c_ocupados` |

- No disponibles: **N = R ∪ I ∪ V ∪ P ∪ Su ∪ L ∪ C ∪ O** (`UNION` en `fn_c_no_disponibles`).
- Disponibles: **D = U − N** (`EXCEPT` en `fn_c_disponibles`).
- El usuario elige una cantidad de conductores: **S ⊆ D** (`fn_guardar_seleccion` rechaza a quien no esté en D).
  El botón "Seleccionar los más cercanos" elige los de menor desplazamiento al patio del cuadro.
- El algoritmo le da trabajo a **A ⊆ S**; los de **S − A** quedan de reserva.
- Un conductor puede estar en varios subconjuntos a la vez (por ejemplo, incapacitado y con la licencia
  vencida). Por eso la suma de los subconjuntos puede ser mayor que |N| (principio de inclusión–exclusión).

### Reglas de trabajo (paso 1)

| Regla | Por defecto | Rango permitido |
|---|---|---|
| Jornada máxima de trabajo | 480 min (8 h) | 240 a 720 |
| Conducción continua máxima | 240 min | 60 a 360 |
| Descanso mínimo entre dos tramos | 30 min | 15 a 240 |
| Tramos por conductor | 2 | 1 a 3 |
| Alistamiento del bus antes de salir del patio | 15 min | 0 a 60 |
| Desplazamiento máximo de la casa al patio | 90 min | 10 a 300 |
| Amplitud máxima (del inicio del primer tramo al fin del último) | 720 min | 240 a 960 y no menor que la jornada |

### Algoritmo (`backend/src/services/programadorConductores.js`)

1. El día de cada bus se divide en **tramos** con relevo en la cabecera. Un tramo es: alistamiento + vacío
   de ida + viajes + vacío de regreso. Dura como máximo `jornada / tramos por conductor` y respeta la
   conducción continua (una espera de 15 min o más en la cabecera cuenta como pausa).
2. Reparto inicial **goloso** (primero el primer tramo de cada bus, para que todos tengan conductor) y luego
   **recocido simulado** (5000 iteraciones): en cada iteración un tramo cambia de conductor al azar
   (o, pocas veces, queda sin conductor) y se acepta según el costo.
3. Restricciones: jornada máxima, tramos máximos, descanso entre tramos, amplitud máxima, desplazamiento
   máximo de la casa al patio, un solo patio por conductor en el día y sin cruces de horario.
4. Costo (mientras más bajo, mejor):

| Concepto | Costo |
|---|---|
| Cada viaje sin conductor | 100 |
| Cada bus sin ningún conductor | 2000 |
| Cada conductor usado (se prefiere dejar reserva) | 30 |
| Cada minuto de desplazamiento casa-patio (ida y regreso) | 1 |

### Confirmación y bloqueo de la programación

`fn_confirmar_programacion` solo confirma si:

- La programación ya está calculada.
- **Al menos el 50 % de los viajes tiene conductor** (puede haber viajes sin conductor).
- Todos los buses tienen al menos un conductor.
- Todos los asignados siguen disponibles en la fecha (A − D = ∅).
- El cuadro no tiene otra programación confirmada para esa fecha.

Al confirmar, los triggers `trg_proteger_programacion`, `trg_proteger_seleccion` y `trg_proteger_asignaciones`
rechazan cualquier cambio (pantalla, API o pgAdmin), y los conductores asignados pasan al conjunto **O**
(ocupados) para cualquier otro cuadro de esa misma fecha.

Otras reglas validadas en PostgreSQL:

- El conductor debe ser mayor de edad; el celular tiene 10 dígitos y empieza por 3; documento y correo no se repiten.
- La fecha de operación no puede ser una fecha pasada.
- Dos novedades del **mismo tipo** no se pueden cruzar en fechas; de **distinto tipo** sí (intersección de conjuntos).
- Un conductor que ya se usó en programaciones no se elimina: se marca como inactivo (pasa al conjunto R).

## Mini FMS

Muestra los cuadros que ya tienen buses y **conductores asignados con programación confirmada** (`fn_fms_listar`).
Al abrir uno se ve:

- **Reloj de simulación**: barra para mover la hora, reproducir o pausar y velocidad x60, x300 o x900.
  Si la fecha de operación es hoy aparece el botón "Hora actual".
- **Mapa sinóptico** de cada ruta (esquema tipo metro, no geográfico): nombre de la ruta, cuadro con los buses
  que están en cada patio, línea punteada del recorrido en vacío, línea de ida y línea de regreso. Cada bus se
  dibuja donde va a esa hora: **azul** con conductor y **ámbar** sin conductor.
- **Diagrama de Gantt** de la programación de buses con una línea en la hora de la simulación. Los viajes sin
  conductor se ven en ámbar y, al pasar el mouse, se ve el conductor de cada viaje.
- **Tabla de estado** de cada bus: en patio, vacío hacia la ruta, en ruta (con % de avance), en cabecera o
  regresando al patio, con su viaje (actual o próximo) y su conductor. Si un conductor asignado tiene una
  novedad en esa fecha (por ejemplo, se incapacitó después de confirmar) aparece una alerta (`fn_fms_asignaciones`).
