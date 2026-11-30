# ARCHITECTURE — Customer Dashboard

## 1. Stack

| Componente | Elección |
|---|---|
| Framework | SvelteKit 2 + Svelte 5 (**solo runes**) |
| Lenguaje | TypeScript (`strict`) |
| Estilos | Tailwind CSS v4 (`@tailwindcss/vite`, `@import "tailwindcss"` en `app.css`) |
| Tests | Vitest (funciones puras). En P2, `@testing-library/svelte` para componentes |
| Calidad | `svelte-check`, ESLint y Prettier (configurados por `sv create`) |
| Adapter | `adapter-auto` (no hay despliegue) |
| Gestor de paquetes | npm (`package-lock.json` versionado) |

**Scaffold:** `npx sv create` con el template minimal, TypeScript y los add-ons tailwindcss, vitest, eslint y prettier. El directorio ya contiene `docs/` y `AGENTS.md`: si `sv` rechaza un directorio no vacío, se genera en una carpeta temporal y se mueven los archivos sin sobrescribir los docs.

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
│   ├── app.css                      # @import "tailwindcss"
│   ├── app.html                     # <html lang="es">
│   ├── app.d.ts
│   ├── lib/
│   │   ├── types.ts                 # CustomerStatus, Customer, CUSTOMER_STATUSES, StatusFilter
│   │   ├── customers.ts             # STATUS_META, FILTER_OPTIONS, filterCustomers()
│   │   ├── customers.test.ts
│   │   ├── format.ts                # formatDate(), formatDateTime()
│   │   ├── format.test.ts
│   │   ├── api.ts                   # ApiError, listCustomers(), getCustomer()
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
│   │       └── mock-customers.ts    # semilla + getMockScenario() + delay()
│   └── routes/
│       ├── +layout.svelte           # header, contenedor, import de app.css
│       ├── +page.svelte             # Customer Dashboard
│       └── api/customers/+server.ts # mock GET /api/customers
│       # P1: +error.svelte · customers/[id]/+page.ts · customers/[id]/+page.svelte
│       #     api/customers/[id]/+server.ts
├── .env.example                     # PUBLIC_API_BASE_URL=/api · MOCK_SCENARIO=ok
└── (archivos de configuración generados por sv: package.json, svelte.config.js, vite.config.ts, tsconfig.json, eslint, prettier)
```

## 3. Flujo de datos

```
+page.svelte ──onMount / Reintentar──▶ listCustomers(fetch)  (lib/api.ts)
                                             │  GET {PUBLIC_API_BASE_URL}/customers
                                             ▼
                  ┌───────────── /api (por defecto) ─────────────┐   ┌──── http://localhost:8000 ────┐
                  │ routes/api/customers/+server.ts (mock)       │   │ customer-api (FastAPI)         │
                  │ lib/server/mock-customers.ts + MOCK_SCENARIO │   │ CORS_ORIGINS incluye :5173     │
                  └──────────────────────────────────────────────┘   └────────────────────────────────┘
customers ($state) ─▶ visibleCustomers = $derived(filterCustomers(customers, statusFilter, searchQuery))
                   ─▶ CustomerTable (md+) / CustomerCardList (<md)
```

- **Lectura de variables de entorno:**
  - `PUBLIC_API_BASE_URL` con `$env/dynamic/public`; si no está definida, se usa `/api`;
  - `MOCK_SCENARIO` con `$env/dynamic/private`, solo en `lib/server` y `+server.ts`.
- **Carga del dashboard en el cliente** (`onMount`): el SSR renderiza el estado `loading` (skeleton) y el navegador hace la petición. Así el estado de carga es visible y el botón "Reintentar" reutiliza la misma función.
- **Detalle (P1):** universal load en `customers/[id]/+page.ts` con el `fetch` de SvelteKit. Un `ApiError` 404 se convierte en `error(404, 'Cliente no encontrado')`, que renderiza `+error.svelte`; cualquier otro error, en `error(500, ...)`.

## 4. Módulos de `lib`

### `types.ts`
```ts
export const CUSTOMER_STATUSES = ['ACTIVE', 'PENDING', 'BLOCKED'] as const;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];
export interface Customer { id: string; name: string; email: string; status: CustomerStatus; created_at: string; }
export type StatusFilter = CustomerStatus | 'ALL';
```

### `customers.ts`
- `STATUS_META: Record<CustomerStatus, { label: string; badgeClass: string }>` es la única fuente de etiquetas y colores.
- `FILTER_OPTIONS: { value: StatusFilter; label: string }[]` contiene Todos, Activos, Pendientes y Bloqueados.
- `filterCustomers(customers: Customer[], status: StatusFilter, query: string): Customer[]` es una función pura que cumple UI-1 y UI-2 y no muta la entrada.

### `format.ts`
- `formatDate(iso: string): string` y `formatDateTime(iso: string): string` usan `Intl.DateTimeFormat('es-MX', ...)`.
- Si el ISO no es válido, devuelven `'—'`.

### `api.ts`
- `class ApiError extends Error { constructor(public status: number, message: string) }`.
- Función interna `request<T>(fetchFn: typeof fetch, path: string): Promise<T>`:
  - construye `${baseUrl}${path}`;
  - si hay un error de red → `ApiError(0, 'No se pudo conectar con el servidor')`;
  - si la respuesta no es `ok` → `ApiError(status, detail)`, donde `detail` es el `detail` del body cuando es string o, si no, un mensaje genérico según el status.
- `listCustomers(fetchFn = fetch): Promise<Customer[]>` y `getCustomer(fetchFn, id): Promise<Customer>`. Ambas se implementan en FE-04; `getCustomer` se usa en el detalle (P1).
- La función de fetch es inyectable: permite usar el `fetch` de SvelteKit en los loads y simularla en los tests.

### `server/mock-customers.ts`
- Semilla de unos 12 clientes:
  - con los tres estados;
  - con nombres con acentos;
  - con emails `@example.com`, incluido uno largo para probar el layout;
  - con `created_at` ISO UTC escalonados.
- `getMockScenario(): 'ok' | 'empty' | 'error'`: si el valor no es válido, devuelve `ok`.
- `delay(ms = 400)`.
- Solo se importa desde código de servidor.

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

En P1, `CustomerTable` y `CustomerCardList` añaden un enlace "Ver detalle" (`<a href="/customers/{id}">` con estilo de botón y `aria-label` que incluye el nombre).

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

- **Vitest (P0):**
  - `customers.test.ts`: filtro por cada estado, `ALL`, búsqueda por nombre y por email, mayúsculas, `trim`, combinación AND, consulta vacía, no mutación de la entrada.
  - `format.test.ts`: fecha válida e inválida.
  - `api.test.ts` (con fetch simulado): 200, 404 con `detail` string, 422 con `detail` array (mensaje genérico) y error de red.
- **Manual (P0):** FE-AC-01, 04, 05, 06, 08 y 11, siguiendo los pasos del README.
- **P2:** test de componente de `StatusBadge` con `@testing-library/svelte`.

## 8. Configuración

| Variable | Ámbito | Default | Uso |
|---|---|---|---|
| `PUBLIC_API_BASE_URL` | público | `/api` | URL base de la API (mock o backend real) |
| `MOCK_SCENARIO` | privado (servidor) | `ok` | `ok` \| `empty` \| `error` en el mock |

`.env` está en `.gitignore`; `.env.example` sí se versiona.
