<div align="center">

<img src="docs/logo.png" alt="Logo de Urbant" width="360" />

# Urbant

Inmobiliaria web para publicar, revisar y buscar inmuebles en todo Uruguay.

![SvelteKit](https://img.shields.io/badge/SvelteKit-3-FF3E00?logo=svelte&logoColor=white)
![Svelte](https://img.shields.io/badge/Svelte-5-FF3E00?logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Plataforma](https://img.shields.io/badge/plataforma-web-0E2A4F)

</div>

---

## Índice

1. [Sobre el proyecto](#sobre-el-proyecto)
2. [Integrantes](#integrantes)
3. [Alcance del sistema](#alcance-del-sistema)
4. [Estado actual: Etapa 2](#estado-actual-etapa-2)
5. [Cómo funciona](#cómo-funciona)
6. [Arquitectura](#arquitectura)
7. [Base de datos](#base-de-datos-supabase--postgresql)
8. [Cómo ejecutar](#cómo-ejecutar)
9. [Comandos de uso diario](#comandos-de-uso-diario)
10. [Pruebas y verificación](#pruebas-y-verificación)
11. [Tecnologías](#tecnologías)

---

## Sobre el proyecto

**Urbant** es una aplicación web Full-Stack para una inmobiliaria, desarrollada con **SvelteKit** y **TypeScript**.

Los clientes envían solicitudes para publicar sus inmuebles (casas, apartamentos o terrenos). Los funcionarios de la inmobiliaria las revisan, las aprueban (el inmueble se publica en el catálogo) o las rechazan con un motivo que el cliente puede consultar.

## Integrantes

| Nombre           | GitHub                                         |
| ---------------- | ---------------------------------------------- |
| Guillermo Robkin | [@GRobkin](https://github.com/GRobkin)         |
| Erick Del Pino   | [@erickdpino](https://github.com/erickdpino)   |
| Katrin Lopez     | [@KatrinLopez](https://github.com/KatrinLopez) |
| Felipe Leal      | [@PinkFloyd96](https://github.com/PinkFloyd96) |

## Alcance del sistema

Alcance del sistema completo. Lo que funciona hoy está en [Estado actual](#estado-actual-etapa-2).

**Cliente**

- Se registra e inicia sesión.
- Envía solicitudes de publicación de inmuebles en cualquier punto de Uruguay, con tipo de inmueble (casa, apartamento o terreno), departamento, ciudad o localidad, dirección, precio, tipo de operación (venta o alquiler), dormitorios, baños, superficie, garaje (cantidad de autos), características y descripción.
- Consulta el estado de sus solicitudes y, si fueron rechazadas, el motivo.

**Funcionario** (área restringida)

- Ve todas las solicitudes y las filtra por estado: pendiente, aprobada o rechazada.
- Aprueba una solicitud (el inmueble se publica en el catálogo) o la rechaza indicando un motivo.
- Gestiona los inmuebles publicados: los edita, cambia su estado (disponible, reservado, vendido/alquilado) o los elimina.

**Público**

- Navega por el catálogo y lo filtra por tipo de inmueble (casa, apartamento o terreno), tipo de operación, departamento (los 19 de Uruguay), rango de precio, cantidad de dormitorios y garaje.

**Seguridad:** autenticación con login y sesión, y áreas restringidas según el rol (`cliente` o `funcionario`).

## Estado actual: Etapa 2

Los datos se guardan en **Supabase (PostgreSQL)** cuando existe el archivo `.env`. Sin esa configuración, la aplicación usa datos de ejemplo en memoria que se reinician junto con el servidor.

Funcionan el catálogo con filtros, el envío de solicitudes y el área de funcionarios, que aprueba y rechaza solicitudes y edita o elimina inmuebles. También elimina solicitudes rechazadas. Cada inmueble disponible tiene su ficha.

Las páginas de login y registro validan los datos en el servidor, pero todavía no inician sesión ni crean cuentas. Como no hay autenticación, `/funcionario` solo responde en desarrollo local. La consulta de solicitudes por parte del cliente todavía no está.

## Cómo funciona

1. El cliente completa el formulario de `/solicitudes/nueva`.
2. El servidor valida cada campo. Si hay errores, devuelve el formulario con los valores cargados y un mensaje por campo.
3. Si todo es válido, la solicitud se guarda con estado `pendiente`.
4. En `/funcionario` se aprueba la solicitud, que publica el inmueble con la foto que indique el funcionario (o una provisoria), o se rechaza con un motivo.
5. El catálogo muestra los inmuebles disponibles y aplica los filtros de la URL, así que cada búsqueda se puede compartir.

## Arquitectura

Los diagramas de la arquitectura están en [docs/arquitectura.md](docs/arquitectura.md).

### Rutas

| Ruta                          | Descripción                                                                       | Flujo cliente-servidor                                                            |
| ----------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `/`                           | Recorrido por los disponibles                                                     | **GET**: `load`                                                                   |
| `/catalogo`                   | Catálogo con filtros (tipo, operación, departamento, precio, dormitorios, garaje) | **GET**: `load` + `{#each}`                                                       |
| `/catalogo/[id]`              | Ficha de un inmueble disponible                                                   | **GET**: `load` con parámetro                                                     |
| `/solicitudes/nueva`          | Formulario de solicitud de publicación                                            | **POST**: Form Action con validación y feedback                                   |
| `/login`                      | Iniciar sesión                                                                    | **POST**: Form Action con validación                                              |
| `/registro`                   | Crear cuenta de cliente                                                           | **POST**: Form Action con validación                                              |
| `/funcionario`                | Solicitudes e inmuebles (solo en desarrollo)                                      | **GET**: `load`. **POST**: aprobar, rechazar, editar, eliminar, eliminarSolicitud |
| `/funcionario/inmuebles/[id]` | Edición de los datos de un inmueble (solo en desarrollo)                          | **GET**: `load`. **POST**: Form Action                                            |

### Estructura de carpetas

```
src/
├── env.ts                  # Declaración de las variables de entorno
├── lib/
│   ├── types.ts            # Interfaces TypeScript (Casa, Solicitud, ...)
│   ├── uruguay.ts          # Los 19 departamentos de Uruguay
│   ├── formato.ts          # Formato de precios, ubicación y etiquetas
│   ├── components/         # Íconos, atributos y componentes de pantalla (ui/)
│   └── server/
│       ├── acceso.ts       # Restricción temporal del área de funcionarios
│       ├── datos.ts        # Lectura y escritura de datos (solo servidor)
│       ├── validacion.ts   # Validación de los datos de una propiedad
│       └── supabase.ts     # Cliente de Supabase (solo servidor)
└── routes/
    ├── +layout.svelte      # Cabecera con menú de navegación y pie de página
    ├── +page.svelte        # Inicio (con su +page.server.ts)
    ├── catalogo/           # Catálogo con filtros
    ├── solicitudes/nueva/  # Formulario de solicitud de publicación
    ├── funcionario/        # Gestión de solicitudes e inmuebles
    ├── login/              # Iniciar sesión
    └── registro/           # Crear cuenta
supabase/schema.sql         # Tablas, políticas y función de aprobación
docs/                       # Diagramas de arquitectura y logo
```

## Base de datos (Supabase / PostgreSQL)

La definición completa está en [supabase/schema.sql](supabase/schema.sql).

**`solicitudes`**

| Campo                            | Tipo                                          | Notas                                 |
| -------------------------------- | --------------------------------------------- | ------------------------------------- |
| id                               | bigint (PK, identity)                         |                                       |
| cliente_nombre                   | text                                          |                                       |
| cliente_email                    | text                                          |                                       |
| tipo                             | enum `casa` \| `apartamento` \| `terreno`     |                                       |
| direccion, ciudad, departamento  | text                                          |                                       |
| precio                           | numeric(12,2)                                 | > 0                                   |
| operacion                        | enum `venta` \| `alquiler`                    |                                       |
| dormitorios, banos, garaje_autos | smallint                                      | ≥ 0                                   |
| area_m2                          | numeric(8,2)                                  | > 0                                   |
| caracteristicas                  | text[]                                        |                                       |
| descripcion                      | text                                          |                                       |
| estado                           | enum `pendiente` \| `aprobada` \| `rechazada` | por defecto `pendiente`               |
| motivo_rechazo                   | text, null                                    | si está rechazada, 5 caracteres o más |
| creada_en                        | timestamptz                                   | `now()`                               |

**`casas`**

| Campo                                                                                                                             | Tipo                                          | Notas                             |
| --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | --------------------------------- |
| id                                                                                                                                | bigint (PK, identity)                         |                                   |
| solicitud_id                                                                                                                      | bigint, null, unique (FK → `solicitudes.id`)  | solicitud que originó el inmueble |
| foto                                                                                                                              | text                                          | URL de la foto                    |
| tipo, direccion, ciudad, departamento, precio, operacion, dormitorios, banos, area_m2, garaje_autos, caracteristicas, descripcion | igual que en `solicitudes`                    | se copian al aprobar              |
| estado                                                                                                                            | enum `disponible` \| `reservado` \| `vendido` | por defecto `disponible`          |
| publicada_en                                                                                                                      | timestamptz                                   | `now()`                           |

La función `aprobar_solicitud` marca la solicitud como aprobada y crea el inmueble en una sola transacción.

**Seguridad:** las dos tablas tienen Row Level Security. La única política pública permite leer los inmuebles disponibles. El resto pasa por el servidor, que usa la clave secreta, y solo ese rol puede ejecutar la función.

Los perfiles de usuario y la tabla de imágenes se agregan con la autenticación.

## Cómo ejecutar

Requisitos: Node.js 22.17 o superior.

```sh
git clone https://github.com/GRobkin/Urbant.git
cd Urbant
npm install
npm run dev -- --open
```

### Configurar Supabase

Sin configuración la aplicación usa datos de ejemplo en memoria. Para usar Supabase:

1. Crear un proyecto en Supabase y ejecutar [supabase/schema.sql](supabase/schema.sql) en el SQL Editor.
2. Copiar `.env.example` como `.env` y completar `SUPABASE_URL` y `SUPABASE_SECRET_KEY`.
3. Reiniciar `npm run dev`.

## Comandos de uso diario

| Comando           | Qué hace                                   |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Servidor de desarrollo con recarga en vivo |
| `npm run check`   | Verificación de tipos (svelte-check)       |
| `npm run lint`    | Revisa el formato con Prettier             |
| `npm run format`  | Formatea todo el código con Prettier       |
| `npm run build`   | Build de producción                        |
| `npm run preview` | Sirve el build de producción en local      |

## Pruebas y verificación

Por ahora el proyecto no tiene pruebas automáticas. Antes de cada commit se corre:

```sh
npm run check
```

El comando no reporta errores ni advertencias. La validación de los formularios (login, registro, solicitud y funcionario) se hace en el servidor con Form Actions.

## Tecnologías

- [SvelteKit 3](https://svelte.dev/docs/kit) + [Svelte 5](https://svelte.dev)
- TypeScript
- Tailwind CSS 4
- Supabase (PostgreSQL)
