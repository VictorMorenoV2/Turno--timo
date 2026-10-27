# Turno Óptimo — Sistema de Control de Flota Terrestre

Sistema de control de flota terrestre que se desarrolla bajo el emprendimiento Turno Óptimo, como parte de la práctica profesional por emprendimiento.

Práctica profesional de Ingeniería de Sistemas (2026).

## Módulos

| # | Módulo | Estado |
|---|---|---|
| 1 | Administración de Usuarios | Pendiente |
| 2 | Programación de Buses | En desarrollo (cuadros: patios, trayectos, tiempos y frecuencias) |
| 3 | Programación de Conductores | Pendiente |
| 4 | Mini FMS | Pendiente |

## Tecnologías

- **Base de datos:** PostgreSQL 18 (base `turno_optimo`, puerto 5433). Toda la lógica vive en funciones `fn_...`
- **Backend:** Node.js + Express + `pg`. Solo recibe la petición, llama a la función de PostgreSQL y devuelve el resultado. Usa JWT para la sesión
- **Frontend:** React + Vite + React Router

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
| Cuadros | `fn_listar_cuadros`, `fn_obtener_cuadro`, `fn_crear_cuadro`, `fn_actualizar_cuadro`, `fn_eliminar_cuadro` |
| Patios | `fn_listar_patios`, `fn_guardar_patio`, `fn_eliminar_patio` |
| Trayectos | `fn_listar_trayectos`, `fn_guardar_trayecto`, `fn_guardar_tiempos_trayecto`, `fn_eliminar_trayecto` |
| Tiempos en vacío | `fn_listar_tiempos_vacio`, `fn_guardar_tiempo_vacio` |
| Frecuencias | `fn_listar_frecuencias`, `fn_crear_frecuencia`, `fn_eliminar_frecuencia` |
| Ayuda | `fn_validar_tres_valores` (mínimo <= óptimo <= máximo) |

## Estructura de carpetas

```
turno-optimo/
├── backend/
│   ├── .env                       Datos de conexión a PostgreSQL
│   └── src/
│       ├── server.js              Inicia la API, registra las rutas y maneja los errores de PostgreSQL
│       ├── db.js                  Conexión a PostgreSQL
│       ├── middleware/            Verificación de sesión (token)
│       └── routes/                Cada ruta llama a una función fn_... de PostgreSQL
└── frontend/src/
    ├── App.jsx                    Pantallas de la aplicación
    ├── api.js                     Funciones para llamar al backend
    ├── components/                Encabezado y protección de rutas
    └── pages/
        ├── Login.jsx
        ├── Menu.jsx               Las 4 tarjetas principales
        └── buses/                 Módulo Programación de Buses
```

## Modelo de datos (Programación de Buses)

```
usuarios ──< cuadros ──< patios ──────┐
                    └──< trayectos ──< tiempos_vacio (patio + trayecto)
                               └────< frecuencias (por franja horaria)
```

Todos los tiempos y frecuencias usan **3 variables: mínimo, óptimo y máximo**
(en minutos), con la regla `mínimo <= óptimo <= máximo`.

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
Pueden ingresar los usuarios **activos** con perfil `Admin` o `Usuario`;
los que tienen perfil `NULL` reciben el mensaje "Su usuario no tiene un perfil autorizado para ingresar".

La pantalla de login tiene tres botones:

- **Ingresar**: inicia sesión (token JWT de 8 horas).
- **Registrarse**: ventana con nombres, apellidos, documento, fecha de nacimiento, correo, celular, usuario y contraseña. Se guarda con `fn_registrar_usuario`, que valida mayoría de edad, formato de correo y celular, contraseña segura (8+ caracteres con letras y números) y que usuario, correo y documento no estén repetidos. El usuario queda con perfil `Usuario` y ya puede ingresar.
- **¿Olvidó su contraseña?**: ventana donde el usuario confirma su identidad con usuario + correo + número de documento y escribe una contraseña nueva (`fn_restablecer_contrasena`).

Al **cerrar sesión** se muestra una ventana de confirmación.

### Cambiar una contraseña

Las contraseñas se guardan cifradas, por eso **no se deben editar directamente en la tabla**.
En pgAdmin, abrir el Query Tool sobre la base `turno_optimo` y ejecutar:

```sql
SELECT fn_cambiar_contrasena('admin', 'NuevaContraseña');
```
