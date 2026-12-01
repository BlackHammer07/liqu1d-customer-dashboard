<script lang="ts">
	let {
		variant,
		onClearFilters
	}: { variant: 'no-data' | 'no-results'; onClearFilters?: () => void } = $props();
</script>

<div class="flex flex-col items-center px-4 py-12 text-center">
	<span
		aria-hidden="true"
		class="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary"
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
			{#if variant === 'no-data'}
				<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
				<circle cx="9" cy="7" r="4" />
				<path d="M22 21v-2a4 4 0 0 0-3-3.87" />
				<path d="M16 3.13a4 4 0 0 1 0 7.75" />
			{:else}
				<circle cx="11" cy="11" r="8" />
				<path d="m21 21-4.35-4.35" />
			{/if}
		</svg>
	</span>

	<h3 class="mt-4 text-base font-semibold text-ink">
		{variant === 'no-data'
			? 'Aún no hay clientes registrados.'
			: 'Ningún cliente coincide con los filtros.'}
	</h3>

	{#if variant === 'no-results' && onClearFilters}
		<button
			type="button"
			onclick={onClearFilters}
			class="mt-6 inline-flex h-10 items-center rounded-lg border border-control bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
		>
			Limpiar filtros
		</button>
	{/if}
</div>
