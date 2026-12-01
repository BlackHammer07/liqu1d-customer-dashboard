# AGENTS.md — Guía para el agente ejecutor (Customer Dashboard)

Implementas tareas de este repositorio **una a la vez**, siguiendo un brief del arquitecto. El responsable técnico (humano) aprueba todos los cambios.

## Fuentes de verdad (en este orden)

1. `docs/SPEC.md`: requisitos, comportamiento de la UI, contrato de API y criterios de aceptación.
2. `docs/ARCHITECTURE.md`: estructura, módulos, componentes y estado.
3. `docs/TASKS.md`: tareas, dependencias y prioridades.
4. El brief de la tarea en curso.

Si algo es ambiguo o contradictorio, **detente y pregunta**. No inventes requisitos.

## Flujo de trabajo

1. Lee el brief y las secciones de los docs que referencia.
2. Implementa **solo** lo que está dentro de alcance. No adelantes trabajo de otras tareas.
3. Ejecuta las verificaciones del brief, incluidas las manuales cuando se indiquen.
4. Entrega el **reporte de ejecución** y espera la revisión.

**Está prohibido, salvo instrucción explícita del responsable técnico:**
- hacer commits, amend, rebase o push;
- marcar tareas en `docs/TASKS.md`;
- modificar `docs/*.md` o `AGENTS.md`;
- empezar la siguiente tarea.

## Comandos

```bash
npm ci                 # instalación reproducible desde package-lock.json (Node.js >= 22.17)
npm run dev            # http://localhost:5173
npm run check          # svelte-check (tipos)
npm run lint
npm run test           # vitest run
npm run build && npm run preview
```

Escenarios del mock: define `MOCK_SCENARIO=ok|empty|error` en `.env` y reinicia `npm run dev`.

**Detener servidores de verificación (Windows):**
- Obtén el PID real del proceso que escucha en el puerto (`Get-NetTCPConnection -LocalPort <puerto> -State Listen` → `OwningProcess`).
- Antes de detenerlo, verifica su identidad (línea de comandos con `Get-CimInstance Win32_Process`).
- Detén solo ese árbol de procesos (`taskkill /F /T /PID <pid>`) y confirma que el puerto quedó libre.
- No uses `$pid` como variable propia: es una variable automática de PowerShell (el PID de la propia shell).

## Reglas de código

- **Svelte 5 solo con runes:**
  - usa `$state`, `$derived`, `$effect` (solo si es imprescindible), `$props` y `$bindable`;
  - eventos como atributos (`onclick`, `oninput`);
  - **prohibido:** `export let`, `$:`, `on:click`, `createEventDispatcher`, `<slot>` (usa snippets) y stores de `svelte/store` para estado local.
- TypeScript estricto. **Sin `any`** (usa `unknown` y estrecha el tipo). Tipa las props de los componentes.
- **SvelteKit 3** (ARCHITECTURE §1, "Convenciones de SvelteKit 3"):
  - imports de `src/lib` con `#lib/...` y extensión explícita `.js` (p. ej., `#lib/customers.js`); `$lib` no existe;
  - estado de la app con `$app/state`; `$app/stores` no existe;
  - enlaces y navegación internos con `resolve()` de `$app/paths`; los IDs de ruta llevan `/` inicial (`resolve('/customers/[id]', { id })`);
  - la configuración de SvelteKit vive en `vite.config.ts`; no crees `svelte.config.js`.
- **Sistema visual:** usa los tokens y convenciones de ARCHITECTURE §9 (`bg-canvas`, `bg-surface`, `text-ink`, `text-muted`, `text-muted-strong`, `border-line`, `border-control`, `bg-accent`…). No uses colores hexadecimales arbitrarios en las clases. `text-muted` solo sobre superficies blancas; sobre el canvas, `text-muted-strong`. Iconos como SVG inline con `aria-hidden="true"`.
- **Tailwind CSS v4:** utilidades en el markup y `@import 'tailwindcss'` en `src/app.css`. No crees `tailwind.config.js` salvo aprobación. Mobile-first (`md:` desde 768 px). Escribe las clases completas y literales (no las construyas concatenando cadenas) para que Tailwind las detecte.
- **Separación:**
  - la lógica va en `src/lib/*.ts` como funciones puras y probadas;
  - los componentes son presentacionales;
  - el estado vive en la página.
- **Código de servidor:**
  - `lib/server/*` solo se importa desde `+server.ts` o desde loads de servidor;
  - las variables de entorno se declaran en `src/env.ts` con `defineEnvVars()`; las privadas se importan de `$app/env/private` y las públicas, de `$app/env/public`;
  - prohibido `$env/*` (deprecado en SvelteKit 3).
- **Accesibilidad:**
  - HTML semántico;
  - `<label>` en cada control;
  - el estado no se comunica solo con color;
  - foco visible;
  - contraste AA (SPEC A11Y-1…7).
- Textos de la UI exactamente como en SPEC §4. Código, comentarios y commits en inglés.
- Sin `console.log` en el código entregado.
- No añadas dependencias fuera de ARCHITECTURE sin aprobación. Versiona `package-lock.json`.

## Pruebas

- Cada AC de la tarea necesita una verificación. La lógica pura (`customers.ts`, `format.ts`, `api.ts`) siempre lleva tests de Vitest.
- En `api.test.ts`, simula `fetch` inyectándolo como parámetro. No hagas peticiones reales.
- Vitest 5 exige al menos una aserción por test (`expect.requireAssertions`).
- Las verificaciones manuales se reportan con los pasos seguidos y su resultado.

## Seguridad

- Nunca incluyas `.env`, credenciales ni datos reales. La semilla del mock usa `@example.com`.
- No muestres al usuario mensajes internos ni trazas. El cliente HTTP no muestra el `detail` del backend (está en inglés): usa los mensajes en español de ARCHITECTURE §4 (`lib/api.ts`).

## Definición de terminado (DoD)

- [ ] Se cumplen todos los AC de la tarea.
- [ ] `npm run check && npm run lint && npm run test && npm run build` en verde.
- [ ] Sin `any` ni sintaxis de Svelte 4.
- [ ] No hay archivos fuera de alcance; `git status` solo muestra lo esperado.
- [ ] README actualizado si cambió la forma de ejecutar o configurar.

## Plantilla del reporte de ejecución

```
# Reporte <TASK-ID>
## Archivos creados / modificados
- ruta — propósito
## Comandos ejecutados y resultado
- `comando` → resultado (resumen; salida completa si falla)
## Verificación manual (si aplica)
- paso → resultado
## Criterios de aceptación
- FE-AC-XX: cumplido / no cumplido — evidencia
## Desviaciones respecto al brief (y motivo)
## Preguntas o decisiones pendientes
```
