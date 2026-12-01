<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import type { ErrorProps } from './$types';

	let { error }: ErrorProps = $props();

	const isDetail = $derived(page.route.id === '/customers/[id]');
	const notFound = $derived(error.status === 404);

	const title = $derived(
		notFound && isDetail
			? 'Cliente no encontrado'
			: notFound
				? 'Página no encontrada'
				: isDetail
					? 'No se pudo cargar el cliente.'
					: 'Ocurrió un error inesperado.'
	);

	const description = $derived(
		notFound && isDetail
			? 'No existe un cliente con este identificador.'
			: notFound
				? 'La página que buscas no existe.'
				: isDetail
					? error.message
					: 'Inténtalo de nuevo más tarde.'
	);
</script>

<svelte:head><title>{title} · Customer Dashboard</title></svelte:head>

<section class="rounded-xl border border-line bg-surface p-6 text-center shadow-xs md:p-10">
	<span
		aria-hidden="true"
		class="inline-flex size-12 items-center justify-center rounded-full bg-red-100 text-red-700"
	>
		<svg
			class="size-6"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
			focusable="false"
		>
			<circle cx="12" cy="12" r="10" />
			<path d="M12 8v4" />
			<path d="M12 16h.01" />
		</svg>
	</span>

	<h1 class="mt-4 text-lg font-semibold text-ink">{title}</h1>
	<p class="mt-1 text-sm text-muted">{description}</p>

	<a
		href={resolve('/')}
		class="mt-6 inline-flex items-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
	>
		Volver al dashboard
	</a>
</section>
