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
│   │   ├── assets/favicon.svg       # favicon del template
│   │   ├── types.ts                 # CustomerStatus, Customer, CUSTOMER_STATUSES, StatusFilter
│   │   ├── customers.ts             # STATUS_META, FILTER_OPTIONS, filterCustomers()
│   │   ├── customers.test.ts
│   │   ├── format.ts                # formatDate(), formatDateTime()
│   │   ├── format.test.ts
│   │   ├── api.ts                   # ApiError, isCustomer(), listCustomers() (getCustomer() en FE-09)
│   │   ├── api.test.ts
│   │   ├── components/
│   │   │   ├── StatusBadge.svelte
│   │   │   ├── CustomerFilters.svelte
│   │   │   ├── CustomerTable.svelte
│   │   │   ├── CustomerCardList.svelte
│   │   │   ├── LoadingState.svelte
│   │   │   ├── ErrorState.svelte
│   │   │   └── EmptyState.svelte
│   │   └── server/
│   │       ├── mock-customers.ts    # semilla + getMockCustomersResponse() pura + delay() (server-only)
│   │       └── mock-customers.test.ts
│   └── routes/
│       ├── +layout.svelte           # header, contenedor, import de app.css
│       ├── +page.svelte             # Customer Dashboard
│       └── api/customers/+server.ts # mock GET /api/customers
│       # P1: +error.svelte · customers/[id]/+page.ts · customers/[id]/+page.svelte
│       #     api/customers/[id]/+server.ts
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
- **Detalle (P1):** universal load en `customers/[id]/+page.ts` con el `fetch` de SvelteKit. Un `ApiError` 404 se convierte en `error(404, 'Cliente no encontrado')`, que renderiza `+error.svelte`; cualquier otro error, en `error(500, ...)`. Los cambios de SvelteKit 3 en el manejo de errores (`error()` con mensaje string, `App.Error` con `status`, `page` de `$app/state`) se revisan al especificar FE-09.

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
- `STATUS_META: Record<CustomerStatus, { label: string; badgeClass: string }>` es la única fuente de etiquetas y colores.
- `FILTER_OPTIONS: { value: StatusFilter; label: string }[]` contiene Todos, Activos, Pendientes y Bloqueados.
- `filterCustomers(customers: Customer[], status: StatusFilter, query: string): Customer[]` es una función pura que cumple UI-1 y UI-2 y no muta la entrada.

### `lib/format.ts`
- `formatDate(iso: string): string` y `formatDateTime(iso: string): string` usan `Intl.DateTimeFormat('es-MX', ...)` en la zona horaria del entorno (la del navegador).
- Si el ISO no es válido, devuelven `'—'`.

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
- **`getCustomer(baseUrl, id, fetchFn)`** queda **fuera de FE-04**: se implementa en FE-09 (P1) reutilizando `isCustomer` y el mismo manejo de errores.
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
- `delay(ms = 400)`: la latencia se aplica a **todas** las respuestas del mock.
- Es server-only por estar en `lib/server/`.

### `routes/api/customers/+server.ts`
- Handler `GET` mínimo:
  1. importa `MOCK_SCENARIO` de `$app/env/private`;
  2. hace `await delay()`;
  3. llama a `getMockCustomersResponse(MOCK_SCENARIO, url.searchParams.getAll('status'))`;
  4. responde con `json(body, { status })`.
- No contiene lógica propia.

## 5. Componentes

| Componente | Props (`$props()`) | Responsabilidad |
|---|---|---|
| `StatusBadge` | `status: CustomerStatus` | Pill con la etiqueta y las clases de `STATUS_META` |
| `CustomerFilters` | `status: StatusFilter` (`$bindable`), `query: string` (`$bindable`) | `<select>` de estado + `<input type="search">`, con labels; apilados en mobile y en línea desde `md` |
| `CustomerTable` | `customers: Customer[]` | Tabla semántica (`hidden md:table` o contenedor equivalente) |
| `CustomerCardList` | `customers: Customer[]` | `<ul>` de cards (`md:hidden`) |
| `LoadingState` | — | Skeleton con unas 5 filas; `aria-busy` lo gestiona el contenedor de la página |
| `ErrorState` | `message: string`, `onRetry: () => void` | Mensaje + botón Reintentar |
| `EmptyState` | `variant: 'no-data' \| 'no-results'`, `onClearFilters?: () => void` | Mensaje según la variante; el botón Limpiar solo aparece en `no-results` |

En P1, `CustomerTable` y `CustomerCardList` añaden un enlace "Ver detalle" (`<a href={resolve('/customers/[id]', { id })}>` con estilo de botón y `aria-label` que incluye el nombre).

## 6. Estado de la página (`routes/+page.svelte`)

```ts
type LoadState = 'loading' | 'error' | 'ready';
let customers = $state<Customer[]>([]);
let loadState = $state<LoadState>('loading');
let errorMessage = $state('');
let statusFilter = $state<StatusFilter>('ALL');
let searchQuery = $state('');
const visibleCustomers = $derived(filterCustomers(customers, statusFilter, searchQuery));
async function loadCustomers(): Promise<void> { /* loading → ready | error (ApiError.message) */ }
function clearFilters(): void { statusFilter = 'ALL'; searchQuery = ''; }
onMount(loadCustomers);
```

La plantilla aplica UI-4 con `{#if}` / `{:else if}`. No se usan stores (`writable`) ni `$:`.

## 7. Pruebas

- **Vitest (P0):** cada test con al menos una aserción (`requireAssertions`).
  - `customers.test.ts`: filtro por cada estado, `ALL`, búsqueda por nombre y por email, mayúsculas, `trim`, combinación AND, consulta vacía, no mutación de la entrada.
  - `format.test.ts`: fecha válida e inválida. Es determinista: fija `process.env.TZ` durante el test y lo restaura al terminar, y compara con expresiones regulares tolerantes a variaciones de ICU (p. ej., `nov` / `nov.`).
  - `server/mock-customers.test.ts`: forma de cada cliente según el contrato, orden y desempate (con una lista inyectada), filtro, `status` repetido, 422 exacto (vacío, minúsculas, inválido), precedencia de la validación sobre el escenario, `empty`, `error` e inmutabilidad de la semilla.
  - `api.test.ts` (con `fetch` inyectado y una URL base de prueba; sin simular `$app/*`): URL y cabecera `Accept`; 200 con lista válida, vacía y con propiedades adicionales; error de red; 404, 422, 5xx y otro código (mensaje y `kind`); JSON no válido; elementos con propiedades ausentes, tipos incorrectos o un estado no válido; body que no es un array.
- **Manual (P0):** FE-AC-01, 04, 05, 06, 08 y 11, siguiendo los pasos del README.
- **P2:** test de componente de `StatusBadge` con `@testing-library/svelte`.

## 8. Configuración

| Variable | Ámbito (módulo) | Default | Uso |
|---|---|---|---|
| `PUBLIC_API_BASE_URL` | público (`$app/env/public`) | `/api` | URL base de la API (mock o backend real) |
| `MOCK_SCENARIO` | privado, solo servidor (`$app/env/private`) | `ok` | `ok` \| `empty` \| `error` en el mock |

- Ambas se declaran en `src/env.ts` y se leen en tiempo de ejecución.
- En desarrollo y al compilar, SvelteKit carga `.env` y `.env.local`.
- `.env` está en `.gitignore`; `.env.example` sí se versiona.
