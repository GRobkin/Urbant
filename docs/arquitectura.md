# Arquitectura

## Etapa 2: cliente, servidor y base de datos

```mermaid
flowchart LR
  N["Navegador"] -->|"GET: load"| P["Páginas y +page.server.ts"]
  N -->|"POST: Form Actions"| P
  P --> D["lib/server/datos.ts"]
  D -->|"con .env"| S[("Supabase PostgreSQL")]
  D -->|"sin .env"| M[("Datos en memoria")]
```

## Modelo de datos

```mermaid
erDiagram
  SOLICITUDES |o--o| CASAS : "al aprobarse publica"
  SOLICITUDES {
    bigint id PK
    text cliente_nombre
    text cliente_email
    enum tipo
    numeric precio
    enum estado "pendiente, aprobada, rechazada"
    text motivo_rechazo
  }
  CASAS {
    bigint id PK
    bigint solicitud_id FK
    text foto
    enum tipo
    numeric precio
    enum estado "disponible, reservado, vendido"
  }
```

El diagrama muestra las columnas principales. La definición completa está en [supabase/schema.sql](../supabase/schema.sql).

## Publicación de un inmueble

```mermaid
sequenceDiagram
  actor C as Cliente
  actor F as Funcionario
  participant A as Servidor SvelteKit
  participant B as Base de datos
  C->>A: POST /solicitudes/nueva
  A->>A: Valida los campos
  A->>B: Inserta la solicitud (pendiente)
  F->>A: POST /funcionario?/aprobar
  A->>B: aprobar_solicitud(id, foto)
  B->>B: Marca aprobada y crea la casa
  C->>A: GET /catalogo
  A->>B: Lee los inmuebles disponibles
  A-->>C: Página con el catálogo
```
