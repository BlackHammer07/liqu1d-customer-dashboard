# TASKS — Customer Dashboard

## Convenciones

- **Prioridades:**
  - **P0:** obligatorio. Solo depende de otras P0; con todas las P0 completas, el repo es entregable, incluidos el responsive y la accesibilidad básicos.
  - **P1:** valorado o extra.
  - **P2:** opcional, de última prioridad.
- **Estado:** `[ ]` pendiente · `[x]` completada · `[-]` descartada para esta entrega (no implementada). Solo se marca en el commit aprobado por el responsable técnico.
- **Commit:** `type(scope): summary [TASK-ID]`, por ejemplo `feat(dashboard): add customer filters [FE-05]`. Lo hace el ejecutor (o el responsable) **únicamente después de la aprobación explícita** del responsable.
- **Verificación estándar** (desde FE-01): `npm run check && npm run lint && npm run test && npm run build`.

## Resumen

| Estado | ID | Prio | Tarea | Depende de | AC |
|---|---|---|---|---|---|
| [x] | FE-01 | P0 | Scaffold, configuración y layout base | — | 09 |
| [x] | FE-02 | P0 | Tipos, lógica de dominio y formato + tests | FE-01 | 02, 03 |
| [x] | FE-03 | P0 | API mock `GET /api/customers` | FE-02 | 08 |
| [x] | FE-04 | P0 | Cliente HTTP `api.ts` + tests | FE-02 | 07 |
| [x] | FE-05 | P0 | Sistema visual (tokens) y componentes de presentación, incluido `CustomerSummary` | FE-02 | 04, 06, 11, 16 |
| [x] | FE-06 | P0 | Componentes de estado con la misma dirección visual | FE-05 | 05, 11 |
| [x] | FE-07 | P0 | Layout + página Customer Dashboard + verificación visual, responsive y a11y | FE-03, FE-04, FE-05, FE-06 | 01–06, 11, 16 |
| [x] | FE-08 | P0 | README | FE-07 | 10 |
| [x] | FE-09 | P1 | Detalle de cliente | FE-07 | 12 |
| [x] | FE-10 | P1 | Pulido de accesibilidad y responsive | FE-07 | 14 |
| [x] | INT-01 | P1 | Integración con el backend real | FE-07 + BE-06 (customer-api) | 13 |
| [-] | FE-11 | P2 | Test de componente de `StatusBadge` (descartada para esta entrega) | FE-05 | 15 |

## Detalle

### FE-01 · P0 · Scaffold
- **Entregables:**
  - Proyecto SvelteKit 3 generado con `npx sv create` (minimal, TypeScript, add-ons tailwindcss, vitest, eslint y prettier) fuera del repo y copiado sin sobrescribir `docs/` ni `AGENTS.md`.
  - `tsconfig` estricto y runes forzadas en `vite.config.ts`.
  - `app.html` con `lang="es"`.
  - `app.css` con Tailwind.
  - `+layout.svelte` con header y contenedor.
  - `+page.svelte` provisional con el `h1` "Customer Dashboard".
  - `.env.example`.
  - `.gitignore` que incluya `.env`.
  - `.gitattributes` con `* text=auto eol=lf`.
  - README mínimo.
- **Fuera de alcance:** lógica, componentes y mock.
- **AC:** la verificación estándar pasa y `npm run dev` muestra el título.

### FE-02 · P0 · Dominio
- **Entregables:** `lib/types.ts`, `lib/customers.ts`, `lib/format.ts` y sus tests (`customers.test.ts`, `format.test.ts`).
- **Obligatorio:** eliminar `--passWithNoTests` del script `test` de `package.json` al incorporar estas primeras pruebas.
- **AC:** FE-AC-02 y FE-AC-03 (a nivel de unidad).

### FE-03 · P0 · API mock
- **Entregables:**
  - `src/env.ts` con `defineEnvVars()` y `MOCK_SCENARIO` (privada; ARCHITECTURE §4).
  - `lib/server/mock-customers.ts`: semilla, `delay()` y la función pura `getMockCustomersResponse()`, que valida `?status=` (último valor; 422 idéntico al de FastAPI, también para `''`) antes de aplicar el escenario `ok`/`empty`/`error`.
  - `lib/server/mock-customers.test.ts` (Vitest).
  - `routes/api/customers/+server.ts`: handler mínimo (lee `MOCK_SCENARIO`, aplica unos 400 ms de latencia en todas las respuestas y responde con el resultado de la función pura).
- **AC:** FE-AC-08 (lógica automatizada con Vitest y comportamiento HTTP verificado manualmente).

### FE-04 · P0 · Cliente HTTP
- **Entregables:**
  - `PUBLIC_API_BASE_URL` (pública) añadida a `src/env.ts`, sin modificar `MOCK_SCENARIO`.
  - `lib/api.ts` independiente de `$app/*`, con `ApiError` (`kind` + `status`), `isCustomer` y `listCustomers(baseUrl, fetchFn)`; la URL base y `fetch` se inyectan.
  - `lib/api.test.ts` con `fetch` inyectado.
  - `getCustomer` queda para FE-09.
- **AC:** FE-AC-07.

### FE-05 · P0 · Sistema visual y componentes de presentación
- **Entregables:**
  - Tokens de ARCHITECTURE §9 en `src/app.css` (`@theme`) y estilos base de `body` (`bg-canvas text-ink antialiased`).
  - `STATUS_META.dotClass`, `summarizeCustomers()` y `getInitials()`, con sus tests.
  - Componentes `StatusBadge`, `CustomerSummary`, `CustomerFilters`, `CustomerTable` y `CustomerCardList` (ARCHITECTURE §5 y §9).
  - `components/components.test.ts` (render SSR).
- **Fuera de alcance:** layout, página, estados (FE-06), "Ver detalle" (FE-09).
- **Requisitos incluidos:** RWD-1…5 y A11Y-1…4, 6 y 8 aplicados en el markup y las clases.
- **AC:** FE-AC-04 y FE-AC-16 (unidad y SSR); aporta a FE-AC-06 y FE-AC-11. La verificación visual se hace en FE-07.

### FE-06 · P0 · Componentes de estado
- **Entregables:**
  - `LoadingState` (variantes `summary` y `list`), `ErrorState` y `EmptyState` (variantes `no-data` y `no-results`), con la dirección visual de §9.
  - Sus casos en `components/components.test.ts`.
- **AC:** aporta a FE-AC-05 y FE-AC-11.

### FE-07 · P0 · Layout y página del dashboard
- **Entregables:**
  - `routes/+layout.svelte`: encabezado con la identidad y contenedor de 1280 px (ARCHITECTURE §6, punto 4).
  - `routes/+page.svelte` con el estado y la composición de ARCHITECTURE §6, UI-1…6, `aria-busy`, contador con `aria-live` y `<title>`.
  - `PUBLIC_API_BASE_URL` se importa de `$app/env/public` y se pasa a `listCustomers`.
- **Verificación funcional obligatoria** (se documenta en el reporte):
  1. `MOCK_SCENARIO` en `ok`, `empty` y `error`, incluido "Reintentar".
  2. Filtro, búsqueda, combinación de ambos y "Limpiar filtros"; el resumen no cambia al filtrar.
  3. Recorrido con teclado (Tab, Shift+Tab, Enter, flechas en el selector) con el foco visible en encabezado, búsqueda, selector y botones.
- **Verificación en navegador** (verificador externo, fuera de los repos; ARCHITECTURE §7):
  - `node "C:\Users\Alejandro\Downloads\liqu1d-assessment\tools\fe07-verify\fe07-verify.mjs" "<carpeta de capturas fuera del repo>"`. Cubre 375, 768, 1024 y 1280 px; los escenarios `ok`, `empty` y `error`; la carga, los filtros, el reintento, el teclado, el foco, el desbordamiento, las peticiones y la consola.
  - Las capturas se inspeccionan visualmente con este **checklist**:
    1. Sin scroll horizontal en ningún ancho; contenido centrado con un máximo de 1280 px.
    2. Tarjetas de cliente por debajo de 768 px y tabla desde 768 px.
    3. Resumen en 2 columnas por debajo de 1024 px y en 4 desde 1024 px, con cifras correctas.
    4. Filtros apilados en 375 y en una fila desde 768.
    5. El email largo de la semilla se ajusta sin desbordar en tabla y tarjetas.
    6. Badges con punto y texto legibles; avatares con iniciales.
    7. Radios de 8 a 12 px y sombras mínimas.
    8. Texto secundario legible sobre el canvas (`muted-strong`).
    9. Carga con skeletons y sin cifras; error sin resumen y con "Reintentar"; vacío sin filtros.
- **AC:** FE-AC-01…06, FE-AC-11 y FE-AC-16.

### FE-08 · P0 · README
- **Contenido:**
  - Descripción.
  - Stack.
  - Requisitos (Node.js ≥ 22.17).
  - Instalación y ejecución (`npm ci` para una instalación reproducible desde `package-lock.json`, `npm run dev`).
  - Scripts de verificación.
  - Variables de entorno.
  - Escenarios del mock (`MOCK_SCENARIO`).
  - Cómo conectar con `customer-api` (`PUBLIC_API_BASE_URL` y `CORS_ORIGINS`).
  - Estructura.
  - Decisiones técnicas (D1–D14, resumidas), incluida la dirección visual.
  - Límites conocidos.
  - Nota para Windows: si `npm run test` informa "no tests" o "Vitest failed to find the current suite", ejecutarlo desde una ruta con la unidad en mayúscula (`C:\…`; por ejemplo, desde PowerShell o tras `cd C:\…`). Es una limitación de Vitest con la letra de unidad en minúscula, no del proyecto.
- **AC:** FE-AC-10.

### FE-09 · P1 · Detalle
- **Entregables:**
  - `getCustomer(baseUrl, id, fetchFn)` en `lib/api.ts` con el helper privado `requestJson` (devuelve `{ status, data }`; reutiliza `isCustomer` y el manejo de errores) + tests.
  - `getMockCustomerResponse()` en `lib/server/mock-customers.ts` + tests, y `routes/api/customers/[id]/+server.ts` (mock: 404 `CUSTOMER_NOT_FOUND`, 422 si el UUID no es canónico, respeta `MOCK_SCENARIO`).
  - `routes/customers/[id]/+page.ts` (load universal) y `+page.svelte` (fecha formateada solo en el navegador).
  - `routes/+error.svelte` (SvelteKit 3: `ErrorProps` + `page.route.id`).
  - Indicador de navegación en `routes/+layout.svelte` (barra decorativa + `role="status"` después de `<main>`).
  - Enlace "Ver detalle" en `CustomerTable` (columna "Acciones", anchos de ARCHITECTURE §5) y `CustomerCardList`, con `resolve('/customers/[id]', { id })`; el enlace "Volver al dashboard", con `resolve('/')`. Tests SSR.
  - Actualización del README del dashboard y de la línea de integración del README de `customer-api`.
- **Verificación:** estándar + `curl` del mock y del SSR (200/404/500, mock y backend real) + regresión con los verificadores de FE-07 e INT-01 sin modificarlos + revisión manual breve en el navegador (ARCHITECTURE §7).
- **AC:** FE-AC-12.

### FE-10 · P1 · Pulido de accesibilidad y responsive
- **Entregables** (ARCHITECTURE §5, "Pulido visual"):
  - `splitEmail` + tests y `EmailText.svelte` (tabla, tarjetas y detalle);
  - tarjeta móvil con el pie Estado / Fecha de registro y su skeleton;
  - resumen con el icono a la derecha y cifras más grandes y alineadas, y su skeleton;
  - fondo en el encabezado de la tabla (`text-muted-strong`);
  - jerarquía del `h1`;
  - `w-fit` en el foco del `h2`;
  - subtítulo condicional del directorio (SPEC §4);
  - `max-w-4xl` en el detalle;
  - favicon de la identidad.
- **Verificación:**
  - estándar;
  - regresión con los verificadores de FE-07 e INT-01 sin modificarlos;
  - inspección de las capturas;
  - revisión manual del usuario, incluido Lighthouse de Accesibilidad en Edge DevTools.
- **AC:** FE-AC-14, **cumplido**: Lighthouse Accessibility 100/100 en escritorio y en móvil (CLI con Edge headless sobre el build de producción, página `/`) + revisión visual. La ejecución desde DevTools falló con `NO_FCP`, un problema del entorno; la CLI funcionó sin cambios de código.

### INT-01 · P1 · Integración real
- **Pasos:**
  1. Levantar `customer-api` en `:8000` con `CORS_ORIGINS=http://localhost:5173`.
  2. Crear clientes con `curl`.
  3. Ejecutar el frontend con `PUBLIC_API_BASE_URL=http://localhost:8000`.
  4. Verificar la lista, el filtro, la búsqueda y el detalle (si FE-09 está hecha).
  5. Documentar el procedimiento en ambos README.
- **Verificación realizada (adaptación aprobada):** los pasos 1 a 4 se automatizaron con un verificador E2E externo, no incluido en el repositorio. Este siembra los clientes por la API, en lugar de con `curl`. Si el puerto 8000 está ocupado, arranca el backend en el 8010 y ajusta `PUBLIC_API_BASE_URL`. Además, amplía la prueba con altas y cambios de estado por la API, la caída del backend y la recuperación con "Reintentar" (38/38). El detalle no se verificó porque FE-09 aún no estaba hecha.
- **AC:** FE-AC-13.

### FE-11 · P2 · Test de componente
- **Entregables:** configuración de `@testing-library/svelte` (si `sv` no la dejó lista) y `StatusBadge.test.ts`.
- **AC:** FE-AC-15.
