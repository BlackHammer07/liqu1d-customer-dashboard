<script lang="ts">
	let { message, onRetry }: { message: string; onRetry: () => void } = $props();
</script>

<div role="alert" class="flex flex-col items-center px-4 py-12 text-center">
	<span
		aria-hidden="true"
		class="flex size-12 items-center justify-center rounded-full bg-red-100 text-red-700"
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

	<h3 class="mt-4 text-base font-semibold text-ink">No se pudieron cargar los clientes.</h3>
	<p class="mt-1 max-w-md text-sm text-muted">{message}</p>

	<button
		type="button"
		onclick={onRetry}
		class="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
	>
		<svg
			class="size-4"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
			focusable="false"
		>
			<path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
			<path d="M21 3v5h-5" />
		</svg>
		Reintentar
	</button>
</div>
