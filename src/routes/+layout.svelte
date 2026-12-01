<script lang="ts">
	import '../app.css';
	import { navigating } from '$app/state';
	import { resolve } from '$app/paths';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const isNavigating = $derived(navigating.to !== null);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if isNavigating}
	<div
		aria-hidden="true"
		class="fixed inset-x-0 top-0 z-50 h-0.5 animate-pulse bg-accent motion-reduce:animate-none"
	></div>
{/if}

<header class="border-b border-line bg-surface">
	<div class="mx-auto flex h-16 w-full max-w-7xl items-center px-4 md:px-6 lg:px-8">
		<a
			href={resolve('/')}
			class="inline-flex items-center gap-3 rounded-lg text-base font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
		>
			<span
				aria-hidden="true"
				class="flex size-8 items-center justify-center rounded-lg bg-primary text-white"
			>
				<svg
					class="size-5"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
					focusable="false"
				>
					<path d="M3 3v18h18" />
					<path d="m7 15 4-4 3 3 5-6" />
				</svg>
			</span>
			Customer Dashboard
		</a>
	</div>
</header>

<main class="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8 lg:px-8">
	{@render children()}
</main>

<div role="status" class="sr-only">{isNavigating ? 'Cargando…' : ''}</div>
