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
4. [Estado actual: Etapa 1](#estado-actual-etapa-1)
5. [Cómo funciona](#cómo-funciona)
6. [Arquitectura](#arquitectura)
7. [Base de datos planificada](#base-de-datos-planificada-supabase--postgresql)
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

## Estado actual: Etapa 1

En esta etapa los datos son **simulados en memoria** en el servidor ([src/lib/server/datos.ts](src/lib/server/datos.ts)) y se reinician cada vez que se reinicia el servidor.

Las páginas de login y registro ya tienen su formulario y validan los datos en el servidor, pero todavía no inician sesión ni crean cuentas: eso se conecta con Supabase Auth en la próxima etapa. La consulta de solicitudes del cliente y el área de funcionarios también llegan en próximas etapas.

## Cómo funciona

1. El cliente completa el formulario de `/solicitudes/nueva`.
2. El servidor valida cada campo. Si hay errores, devuelve el formulario con los valores cargados y un mensaje por campo.
3. Si todo es válido, la solicitud se guarda en memoria con estado `pendiente`.
4. El catálogo muestra los inmuebles disponibles y aplica los filtros de la URL, así que cada búsqueda se puede compartir.

## Arquitectura

Los diagramas de la arquitectura están en [docs/arquitectura.md](docs/arquitectura.md).

### Rutas

| Ruta                 | Descripción                                                                       | Flujo cliente-servidor                          |
| -------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------- |
| `/`                  | Inicio con buscador                                                               | **GET**: `load`                                 |
| `/catalogo`          | Catálogo con filtros (tipo, operación, departamento, precio, dormitorios, garaje) | **GET**: `load` + `{#each}`                     |
| `/solicitudes/nueva` | Formulario de solicitud de publicación                                            | **POST**: Form Action con validación y feedback |
| `/login`             | Iniciar sesión                                                                    | **POST**: Form Action con validación            |
| `/registro`          | Crear cuenta de cliente                                                           | **POST**: Form Action con validación            |

### Estructura de carpetas

```
src/
├── lib/
│   ├── types.ts            # Interfaces TypeScript (Casa, Solicitud, ...)
│   ├── uruguay.ts          # Los 19 departamentos de Uruguay
│   ├── formato.ts          # Formato de precios, ubicación y etiquetas
│   ├── components/         # Tarjeta de inmueble, íconos y atributos
│   └── server/datos.ts     # "Base de datos" en memoria (solo servidor)
└── routes/
    ├── +layout.svelte      # Cabecera con menú de navegación y pie de página
    ├── +page.svelte        # Inicio (con su +page.server.ts)
    ├── catalogo/           # Catálogo con filtros
    ├── solicitudes/nueva/  # Formulario de solicitud de publicación
    ├── login/              # Iniciar sesión
    └── registro/           # Crear cuenta
```

## Base de datos planificada (Supabase / PostgreSQL)

La autenticación usará **Supabase Auth**: los usuarios se guardan en `auth.users` y cada uno tiene un perfil con su rol.

**`perfiles`**

| Campo     | Tipo                            | Notas                 |
| --------- | ------------------------------- | --------------------- |
| id        | uuid (PK, FK → `auth.users.id`) |                       |
| nombre    | text                            |                       |
| rol       | enum `cliente` \| `funcionario` | por defecto `cliente` |
| creado_en | timestamptz                     | `now()`               |

**`solicitudes`**

| Campo           | Tipo                                          | Notas                                        |
| --------------- | --------------------------------------------- | -------------------------------------------- |
| id              | bigint (PK, identity)                         |                                              |
| cliente_id      | uuid (FK → `perfiles.id`)                     | quién envía la solicitud                     |
| tipo            | enum `casa` \| `apartamento` \| `terreno`     | en terrenos: dormitorios, baños y garaje = 0 |
| direccion       | text                                          |                                              |
| ciudad          | text                                          | ciudad o localidad                           |
| departamento    | text                                          | uno de los 19 departamentos de Uruguay       |
| precio          | numeric(12,2)                                 | > 0                                          |
| operacion       | enum `venta` \| `alquiler`                    |                                              |
| dormitorios     | smallint                                      | ≥ 0                                          |
| banos           | smallint                                      | ≥ 1 (0 en terrenos)                          |
| area_m2         | numeric(8,2)                                  |                                              |
| garaje_autos    | smallint                                      | 0 = sin garaje                               |
| caracteristicas | text[]                                        |                                              |
| descripcion     | text                                          |                                              |
| estado          | enum `pendiente` \| `aprobada` \| `rechazada` | por defecto `pendiente`                      |
| motivo_rechazo  | text, null                                    | obligatorio si `rechazada`                   |
| revisada_por    | uuid, null (FK → `perfiles.id`)               | funcionario que la revisó                    |
| creada_en       | timestamptz                                   | `now()`                                      |

**`casas`**

| Campo                                                                                                                             | Tipo                                          | Notas                                                        |
| --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------ |
| id                                                                                                                                | bigint (PK, identity)                         |                                                              |
| solicitud_id                                                                                                                      | bigint, unique (FK → `solicitudes.id`)        | solicitud que originó la casa; sus fotos están en `imagenes` |
| tipo, direccion, ciudad, departamento, precio, operacion, dormitorios, banos, area_m2, garaje_autos, caracteristicas, descripcion | (igual que en `solicitudes`)                  | copiados al aprobar; editables                               |
| estado                                                                                                                            | enum `disponible` \| `reservado` \| `vendido` | por defecto `disponible`                                     |
| publicada_en                                                                                                                      | timestamptz                                   | `now()`                                                      |
| actualizada_en                                                                                                                    | timestamptz                                   |                                                              |

**`imagenes`**

Los archivos se guardan en **Supabase Storage** (bucket `inmuebles`); la tabla guarda solo la ruta de cada archivo dentro del bucket.

| Campo        | Tipo                           | Notas                                                   |
| ------------ | ------------------------------ | ------------------------------------------------------- |
| id           | bigint (PK, identity)          |                                                         |
| solicitud_id | bigint (FK → `solicitudes.id`) | al borrar la solicitud se borran sus imágenes (cascade) |
| ruta         | text                           | ej.: `solicitudes/15/a3f9c2.jpg`                        |
| orden        | smallint                       | orden en la galería                                     |
| es_portada   | boolean                        | foto principal; una sola por solicitud                  |
| subida_en    | timestamptz                    | `now()`                                                 |

**Relaciones:** un `perfil` (cliente) tiene muchas `solicitudes`; cada `solicitud` tiene muchas `imagenes` (1:N) y, si se aprueba, genera una `casa` (1:1) que muestra esas mismas imágenes.

**Seguridad (Row Level Security):**

- `casas`: lectura pública; escritura solo para funcionarios.
- `imagenes` y bucket `inmuebles`: el cliente sube imágenes solo a sus solicitudes; lectura pública cuando la solicitud está aprobada; los funcionarios ven todas.
- `solicitudes`: el cliente solo ve e inserta las suyas; los funcionarios ven y actualizan todas.
- `perfiles`: cada usuario ve el suyo; solo un funcionario puede cambiar roles.

## Cómo ejecutar

Requisitos: Node.js 22.17 o superior.

```sh
git clone https://github.com/GRobkin/Urbant.git
cd Urbant
npm install
npm run dev -- --open
```

### Base de datos (Supabase)

Sin configuración la aplicación usa datos de ejemplo en memoria. Para usar Supabase:

1. Crear un proyecto en Supabase y ejecutar [supabase/schema.sql](supabase/schema.sql) en el SQL Editor.
2. Copiar `.env.example` como `.env` y completar `SUPABASE_URL` y `SUPABASE_SECRET_KEY`.
3. Reiniciar `npm run dev`.

El área `/funcionario` permite aprobar y rechazar solicitudes, y editar o eliminar inmuebles. Como todavía no hay autenticación, solo responde en desarrollo local.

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

El comando no reporta errores ni advertencias. La validación de los formularios (login, registro y solicitud) se hace en el servidor con Form Actions.

## Tecnologías

- [SvelteKit 3](https://svelte.dev/docs/kit) + [Svelte 5](https://svelte.dev)
- TypeScript
- Tailwind CSS 4
- Supabase (etapa 2)
