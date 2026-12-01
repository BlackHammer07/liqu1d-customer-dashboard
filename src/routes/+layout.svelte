<script lang="ts">
	import '../app.css';
	import { resolve } from '$app/paths';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<header class="border-b border-slate-200 bg-white">
	<div class="mx-auto w-full max-w-6xl px-4 py-4">
		<a
			href={resolve('/')}
			class="rounded-sm text-lg font-semibold text-slate-900 focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 focus-visible:outline-none"
		>
			Customer Dashboard
		</a>
	</div>
</header>

<main class="mx-auto w-full max-w-6xl px-4 py-6">
	{@render children()}
</main>
