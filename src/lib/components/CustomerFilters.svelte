<script lang="ts">
	import { FILTER_OPTIONS } from '#lib/customers.js';
	import type { StatusFilter } from '#lib/types.js';

	let {
		status = $bindable('ALL'),
		query = $bindable('')
	}: {
		status?: StatusFilter;
		query?: string;
	} = $props();

	const id = $props.id();
</script>

<div class="flex flex-col gap-3 md:flex-row md:items-end">
	<div class="md:flex-1">
		<label for="{id}-search" class="mb-1 block text-xs font-medium text-muted">Buscar</label>
		<div class="relative">
			<svg
				class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
				focusable="false"
			>
				<circle cx="11" cy="11" r="8" />
				<path d="m21 21-4.35-4.35" />
			</svg>
			<input
				id="{id}-search"
				type="search"
				bind:value={query}
				placeholder="Buscar por nombre o email"
				autocomplete="off"
				spellcheck="false"
				class="h-10 w-full rounded-lg border border-control bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-muted focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
			/>
		</div>
	</div>

	<div class="md:w-48">
		<label for="{id}-status" class="mb-1 block text-xs font-medium text-muted">Estado</label>
		<div class="relative">
			<select
				id="{id}-status"
				bind:value={status}
				class="h-10 w-full appearance-none rounded-lg border border-control bg-surface pr-9 pl-3 text-sm text-ink focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
			>
				{#each FILTER_OPTIONS as option (option.value)}
					<option value={option.value}>{option.label}</option>
				{/each}
			</select>
			<svg
				class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
				focusable="false"
			>
				<path d="m6 9 6 6 6-6" />
			</svg>
		</div>
	</div>
</div>
