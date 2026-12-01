# Customer Dashboard

Aplicación web de solo lectura para visualizar clientes registrados en una plataforma financiera. Consume una API REST, permite buscar y filtrar la lista, y muestra estados de carga, error y vacío.

Funcionalidades implementadas:

- Listado de clientes con tabla en escritorio y tablet, y tarjetas en móvil.
- Página de detalle del cliente (`/customers/[id]`) con "Volver al dashboard", accesible desde la tabla y las tarjetas, también por URL directa y al recargar.
- Resumen informativo por estado (total, activos, pendientes y bloqueados).
- Búsqueda por nombre o email.
- Filtro por estado, combinable con la búsqueda.
- Estados de carga, error con reintento, lista vacía y sin resultados.
- Diseño responsive (375, 768, 1024 y 1280 px) y accesible.
- Mock de API integrado con el mismo contrato que el backend.
- Integración configurable con el backend real (`customer-api`).

## Stack

- SvelteKit 3
- Svelte 5 (solo runes)
- TypeScript 6 (estricto)
- Vite 8
- Tailwind CSS v4
- Vitest 5

Las versiones exactas están fijadas en `package-lock.json`.

## Requisitos

- **Recomendado y verificado: Node.js 24 LTS** (probado con Node.js 24.19.0 y npm 11.17.0).
- Versiones compatibles según las dependencias: Node.js **22.17 o superior dentro de 22.x**, **24.x** o **26 o superior**. Node.js 23.x y 25.x **no** son compatibles (ESLint, `@sveltejs/vite-plugin-svelte` y Vitest 5 las excluyen) y, como `.npmrc` tiene `engine-strict=true`, `npm ci` fallaría en ellas.
- El repositorio incluye `.npmrc` con `engine-strict=true`, así que npm rechaza versiones de Node.js que no cumplan los requisitos.

## Instalación desde cero

```bash
git clone https://github.com/BlackHammer07/liqu1d-customer-dashboard.git
cd liqu1d-customer-dashboard
npm ci
```

`npm ci` instala exactamente las versiones de `package-lock.json`.

## Ejecución

```bash
npm run dev
```

La aplicación queda disponible en http://localhost:5173.

Si el puerto 5173 está ocupado:

```bash
npm run dev -- --port 5174
```

Build de producción y vista previa:

```bash
npm run build
npm run preview
```

## Configuración

Las variables se declaran en `src/env.ts` y se leen al arrancar la aplicación.

| Variable              | Ámbito                       | Valores                                       | Uso                                                                                                                     |
| --------------------- | ---------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `PUBLIC_API_BASE_URL` | Pública (cliente y servidor) | Por defecto `/api`                            | URL base de la API. `/api` usa el mock interno; `http://localhost:8000` usa el backend real. Se elimina la barra final. |
| `MOCK_SCENARIO`       | Privada (solo servidor)      | `ok` \| `empty` \| `error` (por defecto `ok`) | Escenario que sirve el mock. Un valor no válido equivale a `ok`.                                                        |

Puedes crear un archivo `.env` a partir de `.env.example`.

PowerShell:

```powershell
Copy-Item .env.example .env
```

bash:

```bash
cp .env.example .env
```

También puedes definirlas como variables del proceso. PowerShell:

```powershell
$env:MOCK_SCENARIO = 'empty'
npm run dev
```

bash:

```bash
MOCK_SCENARIO=empty npm run dev
```

Después de cambiar cualquiera de las variables, reinicia `npm run dev`.

## Escenarios del mock

El endpoint interno `/api/customers` sirve 12 clientes ficticios con una latencia de unos 400 ms y el mismo contrato que el backend, incluido el `422` cuando `?status=` no es válido.

El mock también expone `GET /api/customers/{customer_id}`: devuelve el cliente como `200`, `404` con `CUSTOMER_NOT_FOUND` si no existe y `422` (`uuid_parsing`) si el identificador no es un UUID canónico. Reproduce el contrato para los UUID canónicos que usa la aplicación y no pretende equivaler a todas las representaciones que admite Pydantic.

PowerShell:

```powershell
$env:MOCK_SCENARIO = 'empty'; npm run dev
```

Al terminar, elimina la variable:

```powershell
Remove-Item Env:MOCK_SCENARIO
```

bash:

```bash
MOCK_SCENARIO=error npm run dev
```

Qué se ve en cada escenario:

- `ok`: resumen con 12/5/4/3 y el listado completo.
- `empty`: resumen en ceros y el mensaje "Aún no hay clientes registrados.".
- `error`: mensaje de error con el botón "Reintentar"; el resumen no se muestra.

## Conectar con el backend real (`customer-api`)

1. Arranca [`customer-api`](https://github.com/BlackHammer07/liqu1d-customer-api) en el puerto 8000 siguiendo su README. Su `CORS_ORIGINS` por defecto ya permite `http://localhost:5173`.
2. Arranca el frontend apuntando al backend.

PowerShell:

```powershell
$env:PUBLIC_API_BASE_URL = 'http://localhost:8000'
npm run dev
```

bash:

```bash
PUBLIC_API_BASE_URL=http://localhost:8000 npm run dev
```

Consideraciones:

- Si cambias el puerto del frontend, añade ese origen a `CORS_ORIGINS` del backend.
- Si cambias el puerto del backend, ajusta `PUBLIC_API_BASE_URL` en consecuencia.
- El frontend consume `GET /customers` y `GET /customers/{customer_id}` del contrato; no crea, edita ni cambia estados.

La integración se verificó de extremo a extremo con `customer-api`: los datos reales aparecen en el dashboard, las altas y los cambios de estado hechos por la API se reflejan al recargar, y si el backend se detiene se muestra el error y la vista se recupera con "Reintentar". También se probó en un puerto alternativo (8010) ajustando `PUBLIC_API_BASE_URL`; `CORS_ORIGINS` del backend debe incluir el origen del frontend.

## Pruebas y calidad

```bash
npm run check   # svelte-check (tipos)
npm run lint    # Prettier + ESLint
npm run test    # Vitest
npm run build   # build de producción
```

Las pruebas cubren:

- filtrado por estado, búsqueda por nombre o email y combinación de ambos;
- cálculo del resumen por estado;
- formato de fechas en es-MX;
- cliente HTTP: errores de red, errores HTTP y respuestas no válidas;
- lógica del mock de la API (contrato, orden, validación y escenarios);
- render SSR de los componentes.

**Nota para Windows:** si `npm run test` informa que no encuentra pruebas o "Vitest failed to find the current suite", ejecútalo desde una ruta con la unidad en mayúscula (`C:\…`; por ejemplo, desde PowerShell o tras `cd C:\…`). Es una limitación de Vitest con la letra de unidad en minúscula, no del proyecto.

## Arquitectura

```
src/
├── app.css                 # Tailwind y tokens del sistema visual
├── app.html                # <html lang="es">
├── env.ts                  # variables declaradas con defineEnvVars()
├── lib/
│   ├── api.ts              # cliente HTTP (ApiError, listCustomers, getCustomer)
│   ├── customers.ts        # filtrado y resumen (funciones puras)
│   ├── format.ts           # fechas e iniciales
│   ├── types.ts            # tipos del dominio
│   ├── components/         # componentes presentacionales (Svelte 5)
│   └── server/             # semilla y lógica pura del mock
└── routes/
    ├── +layout.svelte      # encabezado, contenedor y app.css
    ├── +page.svelte        # Customer Dashboard
    ├── +error.svelte       # página de error única
    ├── customers/[id]/     # detalle del cliente (carga universal)
    └── api/customers/      # mock GET /api/customers y /api/customers/[id]
```

Flujo de datos: el dashboard llama a `listCustomers(PUBLIC_API_BASE_URL, fetch)` y el detalle a `getCustomer(PUBLIC_API_BASE_URL, id, fetch)`; el cliente HTTP hace `GET {PUBLIC_API_BASE_URL}/customers` o `/customers/{id}`, que responde con el mock interno o con el backend real. El estado de la pantalla es local a la página con runes (`$state`, `$derived`), sin stores globales.

## Decisiones técnicas

- **SvelteKit 3 y Svelte 5:** SvelteKit 3 es la versión vigente del generador oficial (`sv@latest`) y se usa Svelte 5 solo con runes.
- **Aplicación de solo lectura:** el assessment pide consultar clientes; no hay creación, edición ni cambio de estado.
- **Mock interno con el mismo contrato:** `/api` replica códigos, cuerpos y validaciones del backend, incluido el `422`.
- **Filtrado en el cliente:** el backend no ofrece búsqueda por texto ni paginación; se filtra sobre la lista cargada.
- **Estado local con runes:** la página concentra el estado y los componentes son presentacionales.
- **Cliente HTTP aislado:** recibe la URL base y `fetch` por parámetro, valida la respuesta en tiempo de ejecución y traduce los errores a mensajes en español.
- **Variables de entorno con `defineEnvVars`:** `PUBLIC_API_BASE_URL` es pública y `MOCK_SCENARIO`, privada; ambas con validación simple.
- **Dirección visual "Modern Fintech SaaS":** tokens de Tailwind v4 (canvas, surface, ink, accent…) con contrastes comprobados en el diseño (texto y badges ≥ 4.5:1; bordes de controles ≥ 3:1).
- **Resumen informativo:** se calcula sobre el conjunto completo cargado y no cambia al filtrar ni al buscar.
- **Accesibilidad:** región `aria-live` persistente, `aria-busy` durante la carga, foco gestionado tras reintentar o limpiar filtros, etiquetas en los controles y tabla semántica. Se revisaron los contrastes de los tokens y de los badges. Lighthouse (categoría Accesibilidad, Microsoft Edge headless, build de producción, página `/`) obtuvo 100/100 en escritorio y en móvil. Son pruebas automáticas que no sustituyen una auditoría de conformidad WCAG completa, que no se realizó.
- **Fechas en es-MX:** `Intl.DateTimeFormat('es-MX')` en la zona horaria del navegador.

## Limitaciones conocidas

- Sin paginación: todo el filtrado y la búsqueda ocurren en el cliente.
- Solo lectura: no se crean ni modifican clientes desde la interfaz.
- Los datos del mock viven en memoria y se reinician al reiniciar el servidor.
- Al volver al dashboard desde el detalle, los filtros se restablecen.
- En Windows, Vitest puede no encontrar las pruebas si se ejecuta desde una ruta con la unidad en minúscula (ver "Pruebas y calidad").
