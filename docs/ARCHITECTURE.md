# ARCHITECTURE — Customer Dashboard

## 1. Stack

| Componente | Elección |
|---|---|
| Framework | SvelteKit 3 + Svelte 5 (**solo runes**, forzado con `compilerOptions.runes` en `vite.config.ts`) |
| Lenguaje | TypeScript 6 (`strict`) |
| Build | Vite 8. La configuración de SvelteKit vive en `vite.config.ts`, dentro del plugin `sveltekit({...})`; no existe `svelte.config.js` |
| Estilos | Tailwind CSS v4 (`@tailwindcss/vite`, `@import 'tailwindcss'` en `src/app.css`) |
| Tests | Vitest 5 (funciones puras; `expect.requireAssertions`: cada test necesita al menos una aserción). En P2, `@testing-library/svelte` para componentes |
| Calidad | `svelte-check`, ESLint 10 (`typescript-eslint` con reglas tipadas + `eslint-plugin-svelte`) y Prettier 3 |
| Adapter | `adapter-auto` (no hay despliegue) |
| Runtime | Node.js ≥ 22.17 (requisito de SvelteKit 3; `.npmrc` con `engine-strict=true`) |
| Gestor de paquetes | npm (`package-lock.json` versionado; instalación reproducible con `npm ci`) |

**Scaffold (FE-01, hecho):** `npx sv@1.7.1 create` con el template minimal, TypeScript y los add-ons tailwindcss, vitest (solo unitarias), eslint y prettier. Se generó en una carpeta temporal fuera del repo y se copió sin `.git` ni `node_modules`, conservando `docs/`, `AGENTS.md` y el historial.

**Convenciones de SvelteKit 3:**
- **Imports de `src/lib`:** `#lib/...` (subpath imports de Node, declarados en `package.json` → `"imports": { "#lib/*": "./src/lib/*" }`), **siempre con extensión explícita `.js`** (p. ej., `import { filterCustomers } from '#lib/customers.js'`). `$lib` fue eliminado en SvelteKit 3.
- **Variables de entorno:** se declaran en `src/env.ts` con `defineEnvVars()` de `@sveltejs/kit/env` y se importan desde `$app/env/public` o `$app/env/private`. `$env/*` está deprecado y no se usa.
- **Estado de la app:** `$app/state` (p. ej., `page`). `$app/stores` fue eliminado.
- **Navegación interna:** con `resolve()` de `$app/paths` (lo exige la regla `svelte/no-navigation-without-resolve`). Los IDs de ruta van con `/` inicial: `resolve('/')` y `resolve('/customers/[id]', { id })`.
- **Módulos server-only:** todo archivo dentro de un directorio `server/` (fuera de `src/routes`) o con sufijo `.server.ts`, p. ej., `src/lib/server/mock-customers.ts`.

## 2. Estructura

```
customer-dashboard/
├── AGENTS.md
├── README.md
├── docs/
│   ├── SPEC.md
│   ├── ARCHITECTURE.md
│   └── TASKS.md
├── src/
│   ├── app.css                      # @import 'tailwindcss'
│   ├── app.html                     # <html lang="es">
│   ├── app.d.ts
│   ├── env.ts                       # defineEnvVars(): PUBLIC_API_BASE_URL (pública), MOCK_SCENARIO (privada)
│   ├── lib/
│   │   ├── assets/favicon.svg       # favicon con el logotipo de la identidad (FE-10)
│   │   ├── types.ts                 # CustomerStatus, Customer, CUSTOMER_STATUSES, StatusFilter
│   │   ├── customers.ts             # STATUS_META, FILTER_OPTIONS, filterCustomers(), summarizeCustomers()
│   │   ├── customers.test.ts
│   │   ├── format.ts                # formatDate(), formatDateTime(), getInitials()
│   │   ├── format.test.ts
│   │   ├── api.ts                   # ApiError, isCustomer(), listCustomers(), getCustomer() (FE-09)
│   │   ├── api.test.ts
│   │   ├── components/
│   │   │   ├── StatusBadge.svelte
│   │   │   ├── CustomerSummary.svelte
│   │   │   ├── CustomerFilters.svelte
│   │   │   ├── CustomerTable.svelte
│   │   │   ├── CustomerCardList.svelte
│   │   │   ├── LoadingState.svelte
│   │   │   ├── ErrorState.svelte
│   │   │   ├── EmptyState.svelte
│   │   │   ├── EmailText.svelte     # email con <wbr> tras la @ (FE-10)
│   │   │   └── components.test.ts   # render SSR (svelte/server) de los componentes
│   │   └── server/
│   │       ├── mock-customers.ts    # semilla + getMockCustomersResponse() y getMockCustomerResponse() puras + delay() (server-only)
│   │       └── mock-customers.test.ts
│   └── routes/
│       ├── +layout.svelte           # encabezado, contenedor de 1280 px, app.css, indicador de navegación (FE-09)
│       ├── +page.svelte             # Customer Dashboard
│       ├── +error.svelte            # página de error única (FE-09)
│       ├── customers/[id]/
│       │   ├── +page.ts             # load universal: getCustomer() → data.customer | error(404|500) (FE-09)
│       │   └── +page.svelte         # detalle del cliente (FE-09)
│       └── api/customers/
│           ├── +server.ts           # mock GET /api/customers
│           └── [id]/+server.ts      # mock GET /api/customers/{id} (FE-09)
├── static/robots.txt
├── .env.example                     # PUBLIC_API_BASE_URL=/api · MOCK_SCENARIO=ok
├── vite.config.ts                   # Vite + sveltekit({ compilerOptions, adapter }) + Tailwind + Vitest
└── (configuración: package.json, package-lock.json, tsconfig.json, eslint.config.js, prettier.config.js,
     .prettierignore, .gitignore, .gitattributes, .npmrc, .vscode/)
```

## 3. Flujo de datos

```
+page.svelte ──onMount / Reintentar──▶ listCustomers(PUBLIC_API_BASE_URL, fetch)  (lib/api.ts)
                                             │  GET {PUBLIC_API_BASE_URL}/customers
                                             ▼
                  ┌───────────── /api (por defecto) ─────────────┐   ┌──── http://localhost:8000 ────┐
                  │ routes/api/customers/+server.ts (mock)       │   │ customer-api (FastAPI)         │
                  │ lib/server/mock-customers.ts + MOCK_SCENARIO │   │ CORS_ORIGINS incluye :5173     │
                  └──────────────────────────────────────────────┘   └────────────────────────────────┘
customers ($state) ─▶ visibleCustomers = $derived(filterCustomers(customers, statusFilter, searchQuery))
                   ─▶ CustomerTable (md+) / CustomerCardList (<md)
```

- **Variables de entorno** (declaradas en `src/env.ts`, leídas en tiempo de ejecución):
  - `PUBLIC_API_BASE_URL` se importa de `$app/env/public` en los consumidores (`+page.svelte` en FE-07 y el load del detalle en FE-09), que la pasan como argumento a `lib/api.ts`;
  - `MOCK_SCENARIO` se importa de `$app/env/private` solo en `routes/api/customers/+server.ts`, que lo pasa como argumento a la lógica pura del mock.
- **Carga del dashboard en el cliente** (`onMount`): el SSR renderiza el estado `loading` (skeleton) y el navegador hace la petición. Así el estado de carga es visible y el botón "Reintentar" reutiliza la misma función.
- **Detalle (P1, FE-09):** load universal en `customers/[id]/+page.ts` con el `fetch` del evento. Así la página funciona por SSR (URL directa y recarga) y en la navegación en el cliente, y en la hidratación se reutiliza la respuesta, sin una petición duplicada.
  - `ApiError` con `kind: 'http'` y status 404 o 422 → `error(404, 'Cliente no encontrado')`.
  - Cualquier otro error → `error(500, apiError.message)`, o el mensaje de respaldo si no es un `ApiError`.
  - `error()` se lanza siempre fuera del `try`.
  - **SvelteKit 3 (revisado en 3.4.1):**
    - `error(status, message)` con mensaje string;
    - `App.Error` ya incluye `status` y `message`, así que `app.d.ts` no cambia;
    - `+error.svelte` recibe `error` mediante `ErrorProps` (de `./$types`) y usa `page.route.id` de `$app/state` para distinguir el detalle de otras rutas;
    - `navigating.to` de `$app/state` vale `null` cuando no hay navegación;
    - `resolve()` devuelve rutas **relativas** durante el SSR de una petición (p. ej., `./customers/<id>`) y absolutas fuera de ella.
  - **Carga:** el SSR entrega la página ya con datos. En la navegación en el cliente, el layout muestra una barra decorativa y anuncia "Cargando…" (§6, punto 4). `data-sveltekit-preload-data="hover"` (`app.html`) adelanta la petición al pasar el ratón.
  - **Fechas:** `formatDateTime` usa la zona horaria del entorno. Para que el servidor y el navegador no formateen distinto, el detalle solo formatea tras `onMount` (`hydrated = $state(false)`) y el SSR deja el `<time datetime>` sin texto.

## 4. Módulos de `src`

### `env.ts`
```ts
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_API_BASE_URL: { public: true, schema: (value) => (value || '/api').replace(/\/+$/, '') },
	MOCK_SCENARIO: {
		schema: (value): 'ok' | 'empty' | 'error' => (value === 'empty' || value === 'error' ? value : 'ok')
	}
});
```
- Las dos son de tiempo de ejecución (`static: false`, valor por defecto) y se validan con funciones simples, sin librerías de validación.
- `PUBLIC_API_BASE_URL` sin definir → `/api`; se elimina la barra final.
- `MOCK_SCENARIO` sin definir o con un valor no válido → `ok`.
- FE-03 crea el archivo con `MOCK_SCENARIO`; FE-04 añade `PUBLIC_API_BASE_URL`.

### `lib/types.ts`
```ts
export const CUSTOMER_STATUSES = ['ACTIVE', 'PENDING', 'BLOCKED'] as const;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];
export interface Customer { id: string; name: string; email: string; status: CustomerStatus; created_at: string; }
export type StatusFilter = CustomerStatus | 'ALL';
```

### `lib/customers.ts`
- `STATUS_META: Record<CustomerStatus, { label: string; badgeClass: string; dotClass: string }>` es la única fuente de etiquetas y colores de estado. `dotClass` (FE-05) es el color del indicador circular: ACTIVE `bg-green-600`, PENDING `bg-amber-500`, BLOCKED `bg-red-600`.
- `FILTER_OPTIONS: { value: StatusFilter; label: string }[]` contiene Todos, Activos, Pendientes y Bloqueados.
- `filterCustomers(customers: Customer[], status: StatusFilter, query: string): Customer[]` es una función pura que cumple UI-1 y UI-2 y no muta la entrada.
- `summarizeCustomers(customers: readonly Customer[]): CustomerCounts` (FE-05): función pura que devuelve `{ total, ACTIVE, PENDING, BLOCKED }` sobre la lista recibida. Tipo `CustomerCounts = { total: number } & Record<CustomerStatus, number>`.

### `lib/format.ts`
- `formatDate(iso: string): string` y `formatDateTime(iso: string): string` usan `Intl.DateTimeFormat('es-MX', ...)` en la zona horaria del entorno (la del navegador).
- Si el ISO no es válido, devuelven `'—'`.
- `getInitials(name: string): string` (FE-05), para el avatar decorativo:
  - toma la inicial de la primera palabra y la de la última si hay más de una;
  - las pasa a mayúsculas con `toLocaleUpperCase('es-MX')`, conservando los acentos;
  - devuelve `'?'` si el nombre está vacío.
  - Ejemplos: "María de los Ángeles González" → "MG"; "Ana" → "A".
- `splitEmail(email: string): { local: string; domain: string } | null` (FE-10): parte por la última `@`. Devuelve `null` si no hay `@` o si está al principio o al final.

### `lib/api.ts`
TypeScript puro: **no importa módulos virtuales de SvelteKit** (`$app/*`). La URL base y `fetch` se inyectan como parámetros; el consumidor lee `PUBLIC_API_BASE_URL` de `$app/env/public` y la pasa. Sin dependencias ni capas adicionales.

- **`ApiError`:**
  - `class ApiError extends Error`, con `readonly kind: 'network' | 'http' | 'invalid_response'` y `readonly status: number`;
  - `status` es 0 en los errores de red; en los demás, es el código HTTP de la respuesta.
- **Mensajes en español** (nunca el `detail` del backend, que está en inglés):

  | Caso | `kind` | Mensaje |
  |---|---|---|
  | `fetch` rechaza (red, CORS, servidor caído) | `network` | `No se pudo conectar con el servidor.` |
  | HTTP 404 | `http` | `El recurso solicitado no existe.` |
  | HTTP 422 | `http` | `La solicitud no es válida.` |
  | HTTP 5xx | `http` | `El servidor no pudo procesar la solicitud.` |
  | Otro código no 2xx | `http` | `Error inesperado del servidor (HTTP {status}).` |
  | 2xx con JSON no válido o con una forma inesperada | `invalid_response` | `La respuesta del servidor no es válida.` |

  En las respuestas que no son 2xx no se lee el body.
- **Type guards** (sin dependencias; el JSON se trata como `unknown`):
  - `isCustomer(value: unknown): value is Customer`: objeto no nulo; `id`, `name`, `email` y `created_at` son strings; `status` ∈ `CUSTOMER_STATUSES`.
  - Acepta propiedades adicionales.
  - No repite las validaciones de formato del backend (UUID, email, fecha).
  - Un array vacío es válido.
- **`listCustomers(baseUrl: string, fetchFn: typeof fetch = fetch): Promise<Customer[]>`:**
  1. hace `GET ${baseUrl}/customers` con `Accept: application/json`;
  2. si la respuesta es 2xx, parsea el JSON como `unknown` y exige un array en el que **todos** los elementos cumplan `isCustomer`;
  3. si no, lanza `ApiError` según la tabla anterior.
- **`requestJson(url, fetchFn): Promise<{ status: number; data: unknown }>`** (privado, FE-09):
  - concentra la petición, con `Accept: application/json`, y el manejo de errores de red, HTTP y JSON no válido;
  - devuelve el código HTTP real, que se usa en los `invalid_response` posteriores;
  - `listCustomers` lo usa sin cambiar su comportamiento.
- **`getCustomer(baseUrl: string, id: string, fetchFn: typeof fetch = fetch): Promise<Customer>`** (FE-09):
  - hace `GET ${baseUrl}/customers/${encodeURIComponent(id)}`;
  - exige que `isCustomer(data)` se cumpla y, si no (también con un array), lanza `invalid_response` con el status real.
- `fetch` es inyectable: permite usar el `fetch` de SvelteKit en los loads (FE-09) y simularlo en los tests.

### `lib/server/mock-customers.ts`
- Semilla de unos 12 clientes:
  - con los tres estados;
  - con nombres con acentos;
  - con emails `@example.com`, incluido uno largo para probar el layout;
  - con `created_at` ISO UTC escalonados.
- `getMockCustomersResponse(scenario, statusParams, customers = MOCK_CUSTOMERS)` → `{ status, body }`, función **pura** (no lee variables de entorno ni hace I/O):
  1. **Primero valida los parámetros.** Si `statusParams` no está vacío, cuenta el **último** valor (como FastAPI). Un valor que no esté en `CUSTOMER_STATUSES`, incluido `''`, produce un 422 con el body exacto de FastAPI (`type: "enum"`, `loc: ["query","status"]`, `msg`, `input`, `ctx.expected`), sea cual sea el escenario.
  2. **Después aplica el escenario:** `error` → 500 `{"detail":"Internal server error","code":"INTERNAL_ERROR"}`; `empty` → 200 `[]`; `ok` → 200 con los clientes filtrados por estado y ordenados por `created_at` desc y, a igualdad, por `id` asc.
  3. Devuelve copias: el llamador no puede mutar la semilla.
- `getMockCustomerResponse(scenario, id, customers = MOCK_CUSTOMERS)` → `{ status: 200 | 404 | 422 | 500, body }` (FE-09), función pura:
  1. si `id` no es un UUID canónico (`/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i`) → 422 `{ detail: [{ type: 'uuid_parsing', loc: ['path','customer_id'], msg: 'Input should be a valid UUID', input: id }] }`, sea cual sea el escenario;
  2. `error` → 500 `INTERNAL_ERROR`; `empty` → 404 `CUSTOMER_NOT_FOUND`;
  3. `ok` → busca por `id.toLowerCase()` y devuelve 200 con una copia, o 404 `{"detail":"Customer not found","code":"CUSTOMER_NOT_FOUND"}`.
  - Reproduce el contrato para los UUID canónicos que usa la aplicación; no pretende equivaler a todas las representaciones que admite Pydantic (SPEC §5, "Uso del contrato").
- `delay(ms = 400)`: la latencia se aplica a **todas** las respuestas del mock.
- Es server-only por estar en `lib/server/`.

### `routes/api/customers/+server.ts`
- Handler `GET` mínimo:
  1. importa `MOCK_SCENARIO` de `$app/env/private`;
  2. hace `await delay()`;
  3. llama a `getMockCustomersResponse(MOCK_SCENARIO, url.searchParams.getAll('status'))`;
  4. responde con `json(body, { status })`.
- No contiene lógica propia.
- `routes/api/customers/[id]/+server.ts` (FE-09) sigue el mismo patrón: `await delay()` → `getMockCustomerResponse(MOCK_SCENARIO, params.id)` → `json(body, { status })`.

## 5. Componentes

Componentes **presentacionales**: reciben datos por `$props()` y no hacen peticiones, no leen variables de entorno ni contienen estado de página. Siguen el sistema visual de §9.

| Componente | Tarea | Props (`$props()`) | Responsabilidad |
|---|---|---|---|
| `StatusBadge` | FE-05 | `status: CustomerStatus` | Pill compacta `rounded-full`: indicador circular decorativo (`aria-hidden`, `dotClass`) + etiqueta (`label`), con las clases de `STATUS_META`. |
| `CustomerSummary` | FE-05 | `customers: readonly Customer[]` | `<section aria-label="Resumen de clientes">` con un `<dl>` de 4 tarjetas: Total de clientes, Activos, Pendientes y Bloqueados. Valores de `summarizeCustomers`, cada uno con un icono SVG decorativo. Rejilla de 2 columnas y de 4 desde `lg`. Solo informativo: sin botones ni filtros. |
| `CustomerFilters` | FE-05 | `status: StatusFilter` (`$bindable`, por defecto `'ALL'`), `query: string` (`$bindable`, por defecto `''`) | Búsqueda (`type="search"` con icono de lupa) y `<select>` nativo estilizado (chevron SVG) con `FILTER_OPTIONS`. Labels visibles y asociadas con ids de `$props.id()`. Controles apilados en mobile y en una fila desde `md`. |
| `CustomerTable` | FE-05 | `customers: readonly Customer[]` | `hidden md:block`; `<table>` semántica con `<caption class="sr-only">`. Columnas: Cliente (`<th scope="row">` con avatar de iniciales `aria-hidden`, nombre y email), Estado y Fecha de registro (`<time>` + `formatDate`). Separadores sutiles, hover discreto y `wrap-anywhere` en nombre y email. |
| `CustomerCardList` | FE-05 | `customers: readonly Customer[]` | `md:hidden`; `<ul>` de tarjetas (`<li>`) con los mismos datos que la tabla: avatar, nombre, email y badge, más `<dl>` con "Fecha de registro". Sin scroll horizontal. |
| `LoadingState` | FE-06 | `variant: 'summary' \| 'list'` | Skeletons con `animate-pulse`. `summary`: 4 tarjetas con la misma rejilla que `CustomerSummary`. `list`: unas 5 filas, adaptadas a la tabla y a las tarjetas, más el texto `sr-only` "Cargando clientes…". |
| `ErrorState` | FE-06 | `message: string`, `onRetry: () => void` | `role="alert"`: icono, título "No se pudieron cargar los clientes.", `message` (de `ApiError`, en español) y botón "Reintentar". |
| `EmptyState` | FE-06 | `variant: 'no-data' \| 'no-results'`, `onClearFilters?: () => void` | Mensaje según la variante (SPEC §4). El botón "Limpiar filtros" solo aparece en `no-results`. |

En P1 (FE-09), `CustomerTable` y `CustomerCardList` añaden un enlace "Ver detalle" (`<a href={resolve('/customers/[id]', { id })}>` con estilo de botón secundario, `whitespace-nowrap` y `aria-label="Ver detalle de {nombre}"`).
- **Tabla:** se añade la columna "Acciones" alineada a la derecha. Anchos con `table-fixed`: Estado `w-36` (sin cambios), Fecha de registro `w-40` (antes `w-44`) y Acciones `w-36 lg:w-40`. Así se compensa la columna nueva y la columna Cliente conserva el máximo ancho posible a 768 px. No se reordenan las columnas existentes.
- **Tarjetas:** el enlace va al final de la tarjeta, a todo el ancho. El rediseño de la tarjeta corresponde a FE-10.
- **Botón secundario:** `border border-control bg-surface text-ink hover:bg-canvas` (ink sobre surface 15.80:1 y sobre canvas 14.73:1; borde 3.06:1) + foco de §9.

**Pulido visual (FE-10):**
- **`EmailText`:** componente nuevo con la prop `email: string`. Renderiza `local@<wbr>domain` mediante `splitEmail` (o el email tal cual si no se puede partir) y se usa dentro de los `<p>`/`dd` de email de la tabla, las tarjetas y el detalle. El `<wbr>` favorece el salto tras la `@`; `wrap-anywhere` se conserva como respaldo. El criterio principal es la legibilidad sin desbordamientos.
- **Tarjetas:** el nombre y el email ocupan todo el ancho junto al avatar. El pie es un `<dl>` de 2 columnas con `Estado` (badge) y `Fecha de registro` (alineada a la derecha), y "Ver detalle" va al final. El skeleton `list` móvil replica esta disposición con los mismos márgenes internos (`p-4`, `gap-3`, `mt-3 pt-3`).
- **Resumen:** el icono va a la derecha dentro del `dt` (`flex min-h-10 items-start justify-between`), y el `dd` contiene solo la cifra, con `text-3xl tracking-tight`. El skeleton `summary` sigue la misma disposición.
- **Tabla:** `<thead class="bg-canvas">` con las `th` en `text-muted-strong` (`muted` sobre canvas no llega a AA).
- **Detalle:** todo el contenido va en `mx-auto w-full max-w-4xl`; en móvil no cambia.

**Página de detalle y de error (FE-09):** ver §3 y SPEC §4. Reutilizan `StatusBadge`, `getInitials` y `formatDateTime`, sin componentes nuevos.
- **Enlace "Volver al dashboard"** sobre el canvas: `text-muted-strong hover:text-ink`.
- **Panel:** `rounded-xl border border-line bg-surface shadow-xs`.
- **Etiquetas:** `dt` con `text-muted` sobre blanco.
- **Botón primario de la página de error:** `bg-accent text-white hover:bg-accent-strong`.

## 6. Estado de la página (`routes/+page.svelte`)

```ts
type LoadState = 'loading' | 'error' | 'ready';
let customers = $state<Customer[]>([]);
let loadState = $state<LoadState>('loading');
let errorMessage = $state('');
let statusFilter = $state<StatusFilter>('ALL');
let searchQuery = $state('');
let directoryHeading = $state<HTMLHeadingElement>();
let inFlight = false; // no reactivo: evita peticiones concurrentes
const visibleCustomers = $derived(filterCustomers(customers, statusFilter, searchQuery));
const showDirectoryData = $derived(loadState === 'ready' && customers.length > 0);
const liveMessage = $derived.by(() => { /* ver tabla de la región aria-live */ });
async function loadCustomers(): Promise<void> { /* si inFlight → return; loading → ready | error */ }
function retry(): void { directoryHeading?.focus(); void loadCustomers(); }
function clearFilters(): void { statusFilter = 'ALL'; searchQuery = ''; void tick().then(() => directoryHeading?.focus()); }
onMount(() => { void loadCustomers(); });
```

La plantilla aplica UI-4 con `{#if}` / `{:else if}`. No se usan stores (`writable`) ni `$:`.

**Decisiones de FE-07 (aprobadas):**
- **Carga de datos:** `listCustomers(PUBLIC_API_BASE_URL)`, con la variable importada de `$app/env/public` en la página. La carga se hace en `onMount`, así que el SSR y la hidratación muestran el estado `loading` sin desajustes. Filtrar no hace peticiones (D6).
- **Concurrencia:** la bandera no reactiva `inFlight` ignora `loadCustomers()` mientras hay una petición en curso. Además, el botón "Reintentar" desaparece durante la carga.
- **Errores:** `errorMessage` toma `ApiError.message` (en español). Cualquier otra excepción muestra el respaldo "Ocurrió un error inesperado. Inténtalo de nuevo.". En error, `customers` se vacía.
- **Región `aria-live` persistente** (`<p aria-live="polite" aria-atomic="true">`), siempre en el DOM y **fuera** del contenedor con `aria-busy`:

  | Estado | Texto | Visible |
  |---|---|---|
  | `loading` | `Cargando clientes…` | No (`sr-only`) |
  | `error` | vacío (el anuncio lo hace `role="alert"` de ErrorState) | — |
  | `ready` sin clientes | `Aún no hay clientes registrados.` | No (`sr-only`) |
  | `ready` con clientes | `Mostrando X de Y clientes` (`cliente` en singular si Y es 1) | Sí (`text-sm text-muted`) |

- **`aria-busy`:** se aplica solo al contenedor de resultados (lo que se sustituye al cargar), nunca a la región `aria-live`.
- **Foco programático:** tras "Reintentar" y "Limpiar filtros", el botón desaparece; el foco pasa al `<h2 id="directory-title" tabindex="-1">`. Este muestra `focus:outline-2 focus:outline-offset-4 focus:outline-accent` y lleva `w-fit` (FE-10), para que el contorno se ajuste al título. Se usa `focus:` y no `focus-visible:` porque el foco llega por programa y debe verse aunque la acción se haya hecho con el ratón.
- **Resumen:** con 0 clientes muestra 0/0/0/0, que son cifras reales. Durante la carga muestra el skeleton y, ante un error, no se muestra.
- **Imports:** la página importa solo los 7 componentes que usa directamente; `StatusBadge` lo usan internamente la tabla y las tarjetas.

**Composición (FE-07)**, dentro del contenedor del layout:
1. **Cabecera de página:** `<h1>` "Clientes" (`text-2xl md:text-3xl`, FE-10) + descripción (`text-sm md:text-base`) (SPEC §4); `<svelte:head><title>Clientes · Customer Dashboard</title>`. El subtítulo del directorio depende de `showDirectoryData` (SPEC §4).
2. **Resumen:**
   - `ready` → `<CustomerSummary customers={customers} />` (conjunto completo, no `visibleCustomers`);
   - `loading` → `<LoadingState variant="summary" />`;
   - `error` → nada (no se muestran cifras).
3. **Panel del directorio** (`<section aria-labelledby>`, superficie blanca): `<h2>` "Directorio de clientes" + descripción. Después, según el estado:
   - cabecera del panel: `<h2>`, descripción, `<CustomerFilters>` (solo si `showDirectoryData`) y la región `aria-live` persistente;
   - contenedor de resultados con `aria-busy={loadState === 'loading'}`:
     - `loading` → `<LoadingState variant="list" />`;
     - `error` → `<ErrorState message={errorMessage} onRetry={retry} />`;
     - `ready` sin clientes → `<EmptyState variant="no-data" />` (sin filtros; contador solo para lectores de pantalla);
     - `ready` con clientes y sin coincidencias → `<EmptyState variant="no-results" onClearFilters={clearFilters} />`;
     - si no, `<CustomerTable>` y `<CustomerCardList>` (en un `div class="p-4 md:hidden"`) con `visibleCustomers`.
4. **Layout** (`+layout.svelte`, FE-07):
   - encabezado blanco con borde inferior y la identidad "Customer Dashboard" como enlace a `resolve('/')`, con un logotipo SVG decorativo;
   - `<main>` con `mx-auto w-full max-w-7xl` (1280 px) y padding lateral `px-4 md:px-6 lg:px-8`.
   - **Indicador de navegación (FE-09):**
     - `isNavigating = $derived(navigating.to !== null)`;
     - barra `aria-hidden` con `fixed inset-x-0 top-0 z-50 h-0.5 bg-accent animate-pulse motion-reduce:animate-none`, solo mientras se navega;
     - región persistente `<div role="status" class="sr-only">` con "Cargando…" durante la navegación. Va **después** de `<main>` y sin el atributo `aria-live`, para que la región del contador del dashboard siga siendo la primera `[aria-live="polite"]` del documento (A11Y-5 y verificadores).

## 7. Pruebas

- **Vitest (P0):** cada test con al menos una aserción (`requireAssertions`).
  - `customers.test.ts`: filtro por cada estado, `ALL`, búsqueda por nombre y por email, mayúsculas, `trim`, combinación AND, consulta vacía, no mutación de la entrada.
  - `format.test.ts`: fecha válida e inválida. Es determinista: fija `process.env.TZ` durante el test y lo restaura al terminar, y compara con expresiones regulares tolerantes a variaciones de ICU (p. ej., `nov` / `nov.`).
  - `server/mock-customers.test.ts`: forma de cada cliente según el contrato, orden y desempate (con una lista inyectada), filtro, `status` repetido, 422 exacto (vacío, minúsculas, inválido), precedencia de la validación sobre el escenario, `empty`, `error` e inmutabilidad de la semilla.
  - `api.test.ts` (con `fetch` inyectado y una URL base de prueba; sin simular `$app/*`): URL y cabecera `Accept`; 200 con lista válida, vacía y con propiedades adicionales; error de red; 404, 422, 5xx y otro código (mensaje y `kind`); JSON no válido; elementos con propiedades ausentes, tipos incorrectos o un estado no válido; body que no es un array.
  - `customers.test.ts` también cubre `summarizeCustomers` (lista vacía, conteos por estado y total) y que cada estado tenga `dotClass`. `format.test.ts` también cubre `getInitials`.
  - `components/components.test.ts` (FE-05 y FE-06): render SSR con `render()` de `svelte/server` en el proyecto `server` de Vitest, sin dependencias nuevas. Comprueba semántica y contenido: etiquetas, `aria-hidden` en lo decorativo, `scope`, `caption`, labels asociadas, opciones, valores del resumen y textos de los estados. La apariencia visual no se prueba aquí: se verifica con capturas en FE-07.
- **Navegador (FE-07):** FE-AC-01, 04, 05, 06, 08, 11 y 16.
  - Se usa un verificador externo **fuera de ambos repositorios y no entregable** (`liqu1d-assessment/tools/fe07-verify/`: `cdp.mjs` + `fe07-verify.mjs`). Controla el Microsoft Edge instalado mediante CDP, con solo `fetch`/`WebSocket` de Node, sin dependencias.
  - Levanta el servidor de desarrollo para cada `MOCK_SCENARIO`, comprueba el comportamiento a 375/768/1024/1280 px (estados, filtros, foco, teclado, desbordamiento, peticiones y consola) y guarda capturas fuera del repo.
  - Usa `Page.bringToFront` porque, en headless, una página sin foco no aplica `:focus`.
  - Las capturas se inspeccionan visualmente: el verificador no sustituye esa revisión.
- **Detalle (FE-09):**
  - **Vitest:**
    - `api.test.ts` cubre `getCustomer` (URL, id codificado, 200, `invalid_response` con el status real, red, 404, 422 y 500), y los tests de `listCustomers` siguen igual;
    - `mock-customers.test.ts` cubre `getMockCustomerResponse` (200 con copia, mayúsculas, 404, 422 exacto con precedencia sobre el escenario, `error` y `empty`);
    - `components.test.ts` cubre la columna "Acciones" y los enlaces: el `href` acepta un prefijo relativo `./`.
  - **`curl`:** del mock y del SSR (códigos 200, 404 y 500), con el mock y con el backend real.
  - **Regresión:** los verificadores de FE-07 e INT-01, sin modificarlos.
  - **Revisión manual breve en el navegador:** navegación en el cliente, recarga, teclado, 768 y 375 px, y consola.
- **P2:** test interactivo de `StatusBadge` con `@testing-library/svelte`.

## 8. Configuración

| Variable | Ámbito (módulo) | Default | Uso |
|---|---|---|---|
| `PUBLIC_API_BASE_URL` | público (`$app/env/public`) | `/api` | URL base de la API (mock o backend real) |
| `MOCK_SCENARIO` | privado, solo servidor (`$app/env/private`) | `ok` | `ok` \| `empty` \| `error` en el mock |

- Ambas se declaran en `src/env.ts` y se leen en tiempo de ejecución.
- En desarrollo y al compilar, SvelteKit carga `.env` y `.env.local`.
- `.env` está en `.gitignore`; `.env.example` sí se versiona.

## 9. Sistema visual ("Modern Fintech SaaS", SPEC D13)

**Tokens** (Tailwind v4, `@theme` en `src/app.css`; las utilidades se generan como `bg-canvas`, `text-ink`, `border-line`, etc.):

| Token | Valor | Uso | Contraste verificado |
|---|---|---|---|
| `--color-canvas` | `#F5F7FA` | Fondo general (`body`) | — |
| `--color-surface` | `#FFFFFF` | Encabezado, panel, tarjetas y controles | — |
| `--color-primary` | `#15263E` | Identidad, avatar (`bg-primary/10 text-primary`), énfasis | 15.23:1 sobre blanco |
| `--color-accent` | `#2563EB` | Botones primarios (texto blanco), foco | 5.17:1 (texto y foco) |
| `--color-accent-strong` | `#1D4ED8` | Hover de los botones primarios (texto blanco) | 6.70:1 |
| `--color-ink` | `#182334` | Texto principal | 15.80:1 / 14.73:1 sobre canvas |
| `--color-muted` | `#64748B` | Texto secundario **solo sobre superficies blancas** | 4.76:1 sobre blanco; **4.43:1 sobre canvas (no AA)** |
| `--color-muted-strong` | `#475569` | Texto secundario **sobre el fondo canvas** (p. ej., la descripción de la página) | 7.06:1 sobre canvas |
| `--color-line` | `#E2E8F0` | Bordes y separadores decorativos (tarjetas, panel, filas) | Decorativo |
| `--color-control` | `#8A94A6` | Borde de los controles de formulario (búsqueda y selector) | 3.06:1 (WCAG 1.4.11) |

Badges (`STATUS_META.badgeClass`, verificados): ACTIVE `bg-green-100 text-green-800` 6.45:1 · PENDING `bg-amber-100 text-amber-900` 8.17:1 · BLOCKED `bg-red-100 text-red-800` 6.86:1. El punto (`dotClass`) es decorativo.

**Convenciones:**
- **Tipografía:** la pila del sistema que Tailwind define por defecto (`font-sans`), sin fuentes externas. Escala: `text-xs` (encabezados de tabla, badges), `text-sm` (cuerpo), `text-lg` (h2), `text-2xl` (h1 y valores del resumen, con `tabular-nums`). Pesos `font-medium` y `font-semibold`.
- **Radio:** `rounded-lg` (8 px) en controles, botones y tarjetas de cliente; `rounded-xl` (12 px) en el panel y las tarjetas del resumen; `rounded-full` en badges y avatares.
- **Sombras:** mínimas; solo `shadow-xs` en el panel y las tarjetas del resumen.
- **Espaciado:** escala de Tailwind (múltiplos de 4 px): `gap-3`/`gap-4`, `p-4`, `md:p-6`, separación entre secciones `space-y-6`/`md:space-y-8`.
- **Contenedor:** `max-w-7xl` (1280 px), centrado, con `px-4 md:px-6 lg:px-8`.
- **Breakpoints:** `md` (768 px) para tabla frente a tarjetas y filtros en fila; `lg` (1024 px) para el resumen de 4 columnas.
- **Iconos:** SVG inline (`viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.5"` o `"2"`), con `aria-hidden="true"` y `focusable="false"`. Sin librerías de iconos.
- **Foco:** en todo elemento interactivo, `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`; los controles de formulario cambian además el borde a `border-accent`.
- **Interacción:** hover de fila `hover:bg-canvas/60` (mantiene AA para `text-muted`); botones primarios `bg-accent text-white hover:bg-accent-strong`. No se usan opacidades sobre `accent` con texto blanco, porque bajan el contraste de AA.
- **Prohibido:** colores hexadecimales arbitrarios en las clases (se usan los tokens), fuentes o imágenes externas, sidebar, gráficas y controles sin funcionalidad.
