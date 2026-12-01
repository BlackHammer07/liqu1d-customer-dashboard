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
| D7 | El detalle es una página independiente `/customers/[id]` que usa `GET /customers/{id}`. Se carga con un load universal (SSR + navegación en el cliente), así que funciona por URL directa y al recargar. Un id inexistente o con formato inválido se muestra como "Cliente no encontrado" con HTTP 404. |
| D8 | El estado de la pantalla es local a la página (`$state`/`$derived`), sin store global. |
| D9 | La UI está en español. La pantalla se llama **Customer Dashboard** [OF R1]: es la identidad del encabezado y forma parte del `<title>`. El título visible de la página (`h1`) es "Clientes". |
| D10 | Las fechas se muestran con `Intl.DateTimeFormat('es-MX')` en la zona horaria del navegador. |
| D11 | Por debajo de 768 px se muestran cards; desde 768 px (tablet y desktop), una tabla. |
| D12 | Las variables de entorno se declaran en `src/env.ts` con `defineEnvVars()` y se leen en tiempo de ejecución: `PUBLIC_API_BASE_URL` es pública (`$app/env/public`) y `MOCK_SCENARIO`, privada (`$app/env/private`). Se validan con funciones simples, sin dependencias adicionales. |
| D13 | Dirección visual "Modern Fintech SaaS": tema claro, minimalista y empresarial, con los tokens y las convenciones de ARCHITECTURE §9. Usa fuentes del sistema e iconos SVG inline, sin fuentes, imágenes ni servicios externos. Sin sidebar, gráficas, paginación artificial ni controles sin funcionalidad. |
| D14 | `CustomerSummary`: cuatro tarjetas **informativas** (Total de clientes, Activos, Pendientes, Bloqueados), calculadas sobre el conjunto **completo** cargado, no sobre el resultado filtrado. No filtran al pulsarlas y solo se muestran con datos reales: nunca durante la carga ni ante un error. Es una mejora visual de bajo esfuerzo, sin alcance funcional nuevo. |

## 4. Comportamiento de la UI

### Textos

| Elemento | Texto |
|---|---|
| Encabezado (identidad, enlace a `/`) | `Customer Dashboard` |
| `<title>` del dashboard | `Clientes · Customer Dashboard` |
| Título de página (`h1`) / descripción | `Clientes` / `Consulta los datos y el estado de los clientes registrados.` |
| Resumen (etiquetas de las tarjetas) | `Total de clientes`, `Activos`, `Pendientes`, `Bloqueados` |
| Directorio (`h2`) / descripción | `Directorio de clientes` / `Busca por nombre o email y filtra por estado.` (con filtros disponibles); sin filtros (carga, error o sin datos): `Listado de clientes registrados.` |
| Filtro (label) | `Estado` · opciones `Todos`, `Activos`, `Pendientes`, `Bloqueados` |
| Búsqueda (label / placeholder) | `Buscar` / `Buscar por nombre o email` |
| Contador | `Mostrando {x} de {y} clientes`; `cliente` en singular si `{y}` es 1 (con `aria-live="polite"`) |
| Columnas | `Cliente` (avatar con iniciales + nombre + email), `Estado`, `Fecha de registro` (+ `Acciones` en P1) |
| Tarjeta de cliente (mobile) | Nombre y email a todo el ancho; pie con `Estado` (badge) y `Fecha de registro`; `Ver detalle` al final |
| Badge | ACTIVE → `Activo` (verde) · PENDING → `Pendiente` (ámbar) · BLOCKED → `Bloqueado` (rojo) |
| Error | `No se pudieron cargar los clientes.` + mensaje de `ApiError` (en español) + botón `Reintentar`. Mensaje de respaldo para excepciones inesperadas: `Ocurrió un error inesperado. Inténtalo de nuevo.` |
| Vacío (sin datos) | `Aún no hay clientes registrados.` |
| Sin resultados (por filtros) | `Ningún cliente coincide con los filtros.` + botón `Limpiar filtros` |
| Enlace al detalle (P1, tabla y cards) | `Ver detalle`, con `aria-label` `Ver detalle de {nombre}`; columna `Acciones` en la tabla |
| Detalle (P1) | `<title>` `{nombre} · Customer Dashboard`; `h1` con el nombre; enlace `Volver al dashboard`; campos `Email`, `Fecha de registro` e `ID de cliente`, más el badge de estado |
| Error de la página (P1) | 404 en el detalle: `Cliente no encontrado` / `No existe un cliente con este identificador.` · 404 en otra ruta: `Página no encontrada` / `La página que buscas no existe.` · Error al cargar el detalle: `No se pudo cargar el cliente.` + mensaje de `ApiError` · Otro error: `Ocurrió un error inesperado.` / `Inténtalo de nuevo más tarde.` · Siempre con el enlace `Volver al dashboard` |
| Navegación en curso (P1) | `Cargando…` (solo lectores de pantalla) + barra de progreso decorativa |

### Reglas

| Regla | Detalle |
|---|---|
| UI-1 | **Búsqueda:** se aplica `trim` y se compara sin distinguir mayúsculas, como subcadena de `name` **o** `email`. Una consulta vacía no filtra. |
| UI-2 | El filtro de estado y la búsqueda se combinan con **AND**. `Todos` no filtra por estado. |
| UI-3 | **Orden:** se respeta el de la API (`created_at` desc). |
| UI-4 | **Estados excluyentes:** `loading` → skeleton; `error` → ErrorState; `ready` sin datos → EmptyState "sin datos"; `ready` con datos pero sin coincidencias → EmptyState "sin resultados"; `ready` con coincidencias → lista. |
| UI-5 | **Reintentar** vuelve al estado `loading` y repite la petición. **Limpiar filtros** restablece `Todos` y la búsqueda vacía. |
| UI-6 | **Formato de fecha:** en la lista, solo la fecha (`dateStyle: 'medium'`); en el detalle (P1), fecha y hora (`dateStyle: 'medium', timeStyle: 'short'`). En el detalle, la fecha se formatea solo en el navegador, en su zona horaria: el SSR deja el `<time datetime>` sin texto para evitar desajustes de hidratación. |
| UI-7 | **Detalle (P1):** "Volver al dashboard" regresa a `/`; el dashboard vuelve a cargar la lista y restablece los filtros (estado local, D8). |

### Accesibilidad básica (P0)

| Regla | Detalle |
|---|---|
| A11Y-1 | Tabla semántica (`<table>`, `<th scope="col">`) y cards como lista (`<ul>/<li>`). |
| A11Y-2 | Los controles tienen `<label>` asociado (puede ser visualmente oculto con `sr-only`). |
| A11Y-3 | El estado no se comunica solo con color: el badge siempre muestra texto. |
| A11Y-4 | El foco es visible en todos los elementos interactivos y todo es operable con teclado. |
| A11Y-5 | El contenedor de resultados tiene `aria-busy="true"` durante la carga. Una región `aria-live="polite"` persistente, **fuera** de ese contenedor, anuncia la carga, la ausencia de clientes y el contador "Mostrando X de Y clientes" (ARCHITECTURE §6). Tras "Reintentar" o "Limpiar filtros", el foco pasa al `h2` del directorio, con un indicador visible. La región que anuncia la navegación entre páginas (P1, en el layout) usa `role="status"`, que ya es una región polite implícita, sin atributo `aria-live` explícito. Va después de `<main>` para que la región del contador siga siendo la primera región `aria-live="polite"` del documento. |
| A11Y-6 | El texto tiene un contraste mínimo de 4.5:1, incluidos los badges. El texto secundario usa `#64748B` sobre superficies blancas y `#475569` sobre el fondo `#F5F7FA` (ARCHITECTURE §9). |
| A11Y-8 | Los bordes de los controles de formulario (búsqueda y selector) tienen un contraste ≥ 3:1 con su entorno (`#8A94A6`). Los iconos y avatares son decorativos (`aria-hidden="true"`). |
| A11Y-7 | El documento declara `lang="es"`, cada página tiene un `<title>` significativo y hay un único `<h1>` por página. |

### Responsive básico (P0)

| Regla | Detalle |
|---|---|
| RWD-1 | A 375 px no aparece scroll horizontal; las cards muestran nombre, email, badge y fecha. |
| RWD-2 | A 768 px y 1280 px la tabla es legible; los emails largos hacen salto de línea (`wrap-anywhere`) sin romper el layout. |
| RWD-3 | Los filtros se apilan en mobile y se muestran en línea desde `md`. |
| RWD-4 | El resumen muestra 2 columnas por debajo de 1024 px y 4 desde 1024 px (`lg`). |
| RWD-5 | El contenido está centrado, con un ancho máximo de 1280 px y márgenes laterales consistentes. |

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
  - `GET /api/customers/{customer_id}` (P1): 404 con `CUSTOMER_NOT_FOUND`; 422 si el id no es un UUID en formato canónico (8-4-4-4-12 hexadecimal, sin distinguir mayúsculas), con la estructura de FastAPI (`type: "uuid_parsing"`, `loc: ["path","customer_id"]`, `input`) y un `msg` genérico.
- **Formato del mock:** el mismo JSON y los mismos códigos de error que el contrato. Con `MOCK_SCENARIO=error`, responde 500 `INTERNAL_ERROR`; con `empty`, `[]` en la lista y 404 en el detalle. La validación de formato tiene prioridad sobre el escenario.
- **Alcance de la réplica del UUID:** el mock reproduce el contrato para los UUID que usa la aplicación (formato canónico). No pretende equivaler a todas las representaciones que admite Pydantic (por ejemplo, sin guiones o con el prefijo `urn:uuid:`), que el mock rechaza con 422.

## 6. Criterios de aceptación

| AC | Criterio | Verificación | Prio |
|---|---|---|---|
| FE-AC-01 | `/` muestra la identidad "Customer Dashboard" en el encabezado y en el `<title>`, el `h1` "Clientes" y el directorio con Nombre y Email (columna Cliente), Estado (`StatusBadge`) y Fecha de registro | Manual + capturas | P0 |
| FE-AC-02 | El filtro de estado muestra solo los clientes del estado elegido; "Todos" muestra todos | Unit test (`filterCustomers`) + manual | P0 |
| FE-AC-03 | La búsqueda cumple UI-1 y se combina con el filtro (UI-2) | Unit test + manual | P0 |
| FE-AC-04 | `StatusBadge` acepta `status` como prop y muestra un indicador circular decorativo y la etiqueta de cada estado | Test de render SSR + manual | P0 |
| FE-AC-05 | Los estados de carga, error con "Reintentar", vacío y sin resultados con "Limpiar filtros" cumplen UI-4 y UI-5 | Manual con `MOCK_SCENARIO=ok\|empty\|error` | P0 |
| FE-AC-06 | Se cumplen RWD-1…5 a 375, 768, 1024 y 1280 px | Capturas headless + manual (DevTools) | P0 |
| FE-AC-07 | El cliente HTTP distingue tres tipos de error: fallos de red (`ApiError` con `kind: 'network'`, `status` 0), respuestas no 2xx (`kind: 'http'`) y respuestas 2xx con JSON no válido o con una forma inesperada (`kind: 'invalid_response'`). Los mensajes están en español según el código HTTP. Rechaza clientes con propiedades obligatorias ausentes, tipos incorrectos o un estado no válido; acepta arrays vacíos y propiedades adicionales. | Unit test | P0 |
| FE-AC-08 | El mock cumple §5: filtro `?status=`, 422 si el status es inválido y escenarios `ok`/`empty`/`error` | Manual (navegador o `curl`) | P0 |
| FE-AC-09 | `npm run check`, `npm run lint`, `npm run test` y `npm run build` en verde; sin `any` ni sintaxis de Svelte 4 | Comando + revisión | P0 |
| FE-AC-10 | El README cubre instalación, ejecución, variables, escenarios del mock, integración con el backend y decisiones técnicas | Revisión | P0 |
| FE-AC-11 | Se cumplen A11Y-1…8 | Revisión + navegación con teclado | P0 |
| FE-AC-12 | "Ver detalle" (tabla y cards) navega a `/customers/{id}` y muestra todos los campos, también por URL directa y al recargar, con el mock y con el backend real; un id inexistente o inválido muestra "Cliente no encontrado" (HTTP 404) con un enlace para volver; un fallo de la API muestra el error (HTTP 500) | Unit test (`getCustomer`, mock) + `curl` del SSR + regresión FE-07/INT-01 + manual | P1 |
| FE-AC-13 | Con `PUBLIC_API_BASE_URL=http://localhost:8000` y el backend en marcha, el dashboard muestra los datos reales sin errores de CORS | Manual (INT-01) | P1 |
| FE-AC-14 | Pulido: Lighthouse Accessibility ≥ 90 y revisión visual en un navegador adicional | Manual | P1 |
| FE-AC-15 | Test de componente de `StatusBadge` | Test | P2 |
| FE-AC-16 | `CustomerSummary` cumple D14: muestra el total y los conteos por estado del conjunto completo, no cambia al filtrar o buscar y no se muestra durante la carga ni ante un error | Unit test (`summarizeCustomers`) + render SSR + manual | P0 |
