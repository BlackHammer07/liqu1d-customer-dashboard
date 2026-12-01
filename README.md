# Customer Dashboard

Aplicación web para visualizar la lista de clientes obtenida de una API REST (SvelteKit + Svelte 5 con runes, TypeScript estricto y Tailwind CSS v4).

## Requisitos

- Node.js `>= 22.17` (requisito de `@sveltejs/kit` 3; probado con Node v24.19.0).
- npm (se versiona `package-lock.json`).

## Instalación y ejecución

```bash
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

## Scripts de verificación

```bash
npm run check   # svelte-check (tipos)
npm run lint    # prettier --check + eslint
npm run test    # vitest run
npm run build   # build de producción
```

## Estado

Tarea FE-01: scaffold, configuración y layout base. El resto de la funcionalidad se añade en las tareas siguientes de `docs/TASKS.md`.
