# SPEC — Customer Dashboard

Aplicación web para visualizar la lista de clientes obtenida de una API REST.

Leyenda: **[OF]** = requisito oficial (`requirements/frontend.pdf`) · **[PROP]** = decisión técnica propuesta y aprobada.

## 1. Alcance

**Dentro de alcance**
- Pantalla "Customer Dashboard" con:
  - lista de clientes;
  - filtro por estado;
  - búsqueda;
  - estados de carga, error y vacío;
  - diseño responsive.
- API mock interna.
- Integración configurable con el backend real.
- Página de detalle (extra, P1).

**Fuera de alcance**
- Crear, editar o cambiar el estado de clientes desde la UI.
- Autenticación.
- Paginación.
- Internacionalización (i18n).
- Despliegue.

## 2. Requisitos oficiales [OF]

| ID | Requisito |
|---|---|
| R1 | Pantalla llamada **Customer Dashboard** |
| R2 | Consume una API REST. Se permite una API mock o un endpoint simulado dentro de SvelteKit |
| R3 | Cliente con `id`, `name`, `email`, `status` y `created_at`; estados `ACTIVE`, `PENDING` y `BLOCKED` |
| R4 | Tabla o listado con, al menos, Nombre, Email, Estado y Fecha de registro |
| R5 | Filtro por estado: Todos, Activos, Pendientes y Bloqueados |
| R6 | Búsqueda por nombre o email |
| R7 | Componente reutilizable de estado, por ejemplo `<StatusBadge status="ACTIVE" />` |
| R8 | Manejo de carga, error de API y lista vacía |
| R9 | Responsive en desktop, tablet y mobile; en mobile puede usar cards |
| R10 | Extra: botón **Ver detalle** que muestra el cliente en un modal, un drawer o una página |
| R11 | Tecnología: Svelte/SvelteKit, HTML5, CSS, JS/TS; se permite Tailwind |
| R12 | El README incluye instrucciones de ejecución y una breve explicación de las decisiones técnicas |

## 3. Decisiones técnicas [PROP]

| ID | Decisión |
|---|---|
| D1 | Svelte 5 (solo runes), SvelteKit 3, TypeScript 6 estricto, Vite 8, Tailwind CSS v4 y Vitest 5. Requiere Node.js ≥ 22.17. Se adoptó SvelteKit 3 porque `sv@latest` (1.7.1) ya no genera SvelteKit 2. |
| D2 | La UI es de solo lectura (no hay funciones obligatorias de escritura). |
| D3 | Hay una API mock interna en `/api/customers`, que implementa el contrato compartido (§5) para los endpoints de lectura. |
| D4 | `PUBLIC_API_BASE_URL` selecciona la fuente de datos: `/api` (mock, por defecto) o `http://localhost:8000` (backend real). |
| D5 | `MOCK_SCENARIO=ok\|empty\|error` (por defecto `ok`) y una latencia fija de unos 400 ms en el mock, para poder ver los estados de la UI. |
| D6 | Filtro y búsqueda se aplican en el cliente sobre la lista cargada: el backend no ofrece búsqueda por texto y no hay paginación. |
| D7 | El detalle es una página independiente `/customers/[id]` que usa `GET /customers/{id}`. |
| D8 | El estado de la pantalla es local a la página (`$state`/`$derived`), sin store global. |
| D9 | La UI está en español; el título "Customer Dashboard" se conserva. |
| D10 | Las fechas se muestran con `Intl.DateTimeFormat('es-MX')` en la zona horaria del navegador. |
| D11 | Por debajo de 768 px se muestran cards; desde 768 px (tablet y desktop), una tabla. |
| D12 | Las variables de entorno se declaran en `src/env.ts` con `defineEnvVars()` y se leen en tiempo de ejecución: `PUBLIC_API_BASE_URL` es pública (`$app/env/public`) y `MOCK_SCENARIO`, privada (`$app/env/private`). Se validan con funciones simples, sin dependencias adicionales. |

## 4. Comportamiento de la UI

### Textos

| Elemento | Texto |
|---|---|
| Título | `Customer Dashboard` |
| Filtro (label) | `Estado` · opciones `Todos`, `Activos`, `Pendientes`, `Bloqueados` |
| Búsqueda (label / placeholder) | `Buscar` / `Buscar por nombre o email` |
| Contador | `{n} cliente(s)` (con `aria-live="polite"`) |
| Columnas | `Nombre`, `Email`, `Estado`, `Fecha de registro` (+ `Acciones` en P1) |
| Badge | ACTIVE → `Activo` (verde) · PENDING → `Pendiente` (ámbar) · BLOCKED → `Bloqueado` (rojo) |
| Error | `No se pudieron cargar los clientes.` + botón `Reintentar` |
| Vacío (sin datos) | `Aún no hay clientes registrados.` |
| Sin resultados (por filtros) | `Ningún cliente coincide con los filtros.` + botón `Limpiar filtros` |
| Detalle (P1) | Botón `Ver detalle`; enlace `Volver al dashboard`; 404: `Cliente no encontrado` |

### Reglas

| Regla | Detalle |
|---|---|
| UI-1 | **Búsqueda:** se aplica `trim` y se compara sin distinguir mayúsculas, como subcadena de `name` **o** `email`. Una consulta vacía no filtra. |
| UI-2 | El filtro de estado y la búsqueda se combinan con **AND**. `Todos` no filtra por estado. |
| UI-3 | **Orden:** se respeta el de la API (`created_at` desc). |
| UI-4 | **Estados excluyentes:** `loading` → skeleton; `error` → ErrorState; `ready` sin datos → EmptyState "sin datos"; `ready` con datos pero sin coincidencias → EmptyState "sin resultados"; `ready` con coincidencias → lista. |
| UI-5 | **Reintentar** vuelve al estado `loading` y repite la petición. **Limpiar filtros** restablece `Todos` y la búsqueda vacía. |
| UI-6 | **Formato de fecha:** en la lista, solo la fecha (`dateStyle: 'medium'`); en el detalle (P1), fecha y hora (`dateStyle: 'medium', timeStyle: 'short'`). |

### Accesibilidad básica (P0)

| Regla | Detalle |
|---|---|
| A11Y-1 | Tabla semántica (`<table>`, `<th scope="col">`) y cards como lista (`<ul>/<li>`). |
| A11Y-2 | Los controles tienen `<label>` asociado (puede ser visualmente oculto con `sr-only`). |
| A11Y-3 | El estado no se comunica solo con color: el badge siempre muestra texto. |
| A11Y-4 | El foco es visible en todos los elementos interactivos y todo es operable con teclado. |
| A11Y-5 | El contenedor de la lista tiene `aria-busy="true"` durante la carga, y el contador usa `aria-live="polite"`. |
| A11Y-6 | El texto tiene un contraste mínimo de 4.5:1, incluidos los badges. |
| A11Y-7 | El documento declara `lang="es"`, cada página tiene un `<title>` significativo y hay un único `<h1>` por página. |

### Responsive básico (P0)

| Regla | Detalle |
|---|---|
| RWD-1 | A 375 px no aparece scroll horizontal; las cards muestran nombre, email, badge y fecha. |
| RWD-2 | A 768 px y 1280 px la tabla es legible; los emails largos se truncan con `title` o hacen salto de línea sin romper el layout. |
| RWD-3 | Los filtros se apilan en mobile y se muestran en línea desde `md`. |

## 5. Contrato de API (compartido)

> Este bloque es idéntico en `customer-api/docs/SPEC.md` y `customer-dashboard/docs/SPEC.md`. Todo cambio se aplica en ambos repos y requiere aprobación del responsable técnico.

**Convenciones**
- JSON UTF-8 con campos en `snake_case`.
- Fechas en ISO-8601 UTC con sufijo `Z`.
- `id` es un UUID v4 en formato string.
- Las rutas no llevan prefijo de versión.

### Recurso `Customer`

| Campo | Tipo | Notas |
|---|---|---|
| `id` | string (UUID v4) | Lo genera el servidor |
| `name` | string | 1–100 caracteres tras `strip` |
| `email` | string | Formato válido, normalizado a minúsculas y único |
| `status` | `"ACTIVE"` \| `"PENDING"` \| `"BLOCKED"` | Valor inicial: `PENDING` |
| `created_at` | string (ISO-8601 UTC) | Lo genera el servidor |

```json
{
  "id": "3f8e2b8a-1c2d-4e5f-9a0b-123456789abc",
  "name": "Juan Pérez",
  "email": "juan@example.com",
  "status": "PENDING",
  "created_at": "2026-11-30T18:25:43.511000Z"
}
```

### Endpoints

| Método y ruta | Request | Respuesta exitosa | Errores |
|---|---|---|---|
| `GET /health` | — | `200` `{"status": "ok"}` | — |
| `POST /customers` | Body `{"name": string, "email": string}`, sin campos adicionales | `201` `Customer` + header `Location: /customers/{id}` | `409` `EMAIL_ALREADY_EXISTS` · `422` |
| `GET /customers` | Query opcional `status` ∈ {ACTIVE, PENDING, BLOCKED} | `200` `Customer[]` ordenado por `created_at` desc (puede ser `[]`) | `422` |
| `GET /customers/{customer_id}` | `customer_id` UUID | `200` `Customer` | `404` `CUSTOMER_NOT_FOUND` · `422` |
| `PATCH /customers/{customer_id}/status` | Body `{"status": "ACTIVE" \| "PENDING" \| "BLOCKED"}`, sin campos adicionales | `200` `Customer` actualizado | `404` `CUSTOMER_NOT_FOUND` · `422` |

### Formato de errores

- **Errores de dominio y del servidor** (`404`, `409`, `500`):
  ```json
  { "detail": "Customer not found", "code": "CUSTOMER_NOT_FOUND" }
  ```
  | Código HTTP | `code` | `detail` |
  |---|---|---|
  | 404 | `CUSTOMER_NOT_FOUND` | `Customer not found` |
  | 409 | `EMAIL_ALREADY_EXISTS` | `A customer with this email already exists` |
  | 500 | `INTERNAL_ERROR` | `Internal server error` |
- **Errores de validación** (`422`): formato estándar de FastAPI.
  ```json
  { "detail": [ { "loc": ["body", "email"], "msg": "...", "type": "..." } ] }
  ```
- Los clientes de la API deben basarse en el **código HTTP**. `detail` solo se puede mostrar al usuario cuando es un string.

### Integración

- El backend habilita CORS para los orígenes de `CORS_ORIGINS`, una lista separada por comas. Valor por defecto: `http://localhost:5173`.
- El frontend define la URL base con `PUBLIC_API_BASE_URL`. Valor por defecto: `/api` (mock interno). Para usar el backend real: `http://localhost:8000`.

### Uso del contrato en este proyecto

- **Endpoints que consume el frontend:**
  - `GET /customers` (P0);
  - `GET /customers/{customer_id}` (P1, detalle).
- **Endpoints que replica el mock** (`/api`):
  - `GET /api/customers` con `?status=`: valida el status y devuelve 422 si es inválido;
  - `GET /api/customers/{customer_id}` (P1): 404 con `CUSTOMER_NOT_FOUND`.
- **Formato del mock:** el mismo JSON y los mismos códigos de error que el contrato. Con `MOCK_SCENARIO=error`, responde 500 `INTERNAL_ERROR`; con `empty`, `[]`.

## 6. Criterios de aceptación

| AC | Criterio | Verificación | Prio |
|---|---|---|---|
| FE-AC-01 | `/` muestra el `h1` "Customer Dashboard" y la lista con Nombre, Email, Estado (`StatusBadge`) y Fecha de registro | Manual | P0 |
| FE-AC-02 | El filtro de estado muestra solo los clientes del estado elegido; "Todos" muestra todos | Unit test (`filterCustomers`) + manual | P0 |
| FE-AC-03 | La búsqueda cumple UI-1 y se combina con el filtro (UI-2) | Unit test + manual | P0 |
| FE-AC-04 | `StatusBadge` acepta `status` como prop y muestra la etiqueta y el color de cada estado | Manual (test de componente: P2) | P0 |
| FE-AC-05 | Los estados de carga, error con "Reintentar", vacío y sin resultados con "Limpiar filtros" cumplen UI-4 y UI-5 | Manual con `MOCK_SCENARIO=ok\|empty\|error` | P0 |
| FE-AC-06 | Se cumplen RWD-1…3 a 375, 768 y 1280 px | Manual (DevTools) | P0 |
| FE-AC-07 | El cliente HTTP distingue tres tipos de error: fallos de red (`ApiError` con `kind: 'network'`, `status` 0), respuestas no 2xx (`kind: 'http'`) y respuestas 2xx con JSON no válido o con una forma inesperada (`kind: 'invalid_response'`). Los mensajes están en español según el código HTTP. Rechaza clientes con propiedades obligatorias ausentes, tipos incorrectos o un estado no válido; acepta arrays vacíos y propiedades adicionales. | Unit test | P0 |
| FE-AC-08 | El mock cumple §5: filtro `?status=`, 422 si el status es inválido y escenarios `ok`/`empty`/`error` | Manual (navegador o `curl`) | P0 |
| FE-AC-09 | `npm run check`, `npm run lint`, `npm run test` y `npm run build` en verde; sin `any` ni sintaxis de Svelte 4 | Comando + revisión | P0 |
| FE-AC-10 | El README cubre instalación, ejecución, variables, escenarios del mock, integración con el backend y decisiones técnicas | Revisión | P0 |
| FE-AC-11 | Se cumplen A11Y-1…7 | Revisión + navegación con teclado | P0 |
| FE-AC-12 | "Ver detalle" (tabla y cards) navega a `/customers/{id}` y muestra todos los campos; un id inexistente muestra un 404 con un enlace para volver | Manual | P1 |
| FE-AC-13 | Con `PUBLIC_API_BASE_URL=http://localhost:8000` y el backend en marcha, el dashboard muestra los datos reales sin errores de CORS | Manual (INT-01) | P1 |
| FE-AC-14 | Pulido: Lighthouse Accessibility ≥ 90 y revisión visual en un navegador adicional | Manual | P1 |
| FE-AC-15 | Test de componente de `StatusBadge` | Test | P2 |
