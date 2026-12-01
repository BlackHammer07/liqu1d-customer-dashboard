<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { PUBLIC_API_BASE_URL } from '$app/env/public';
	import { ApiError, listCustomers } from '#lib/api.js';
	import { filterCustomers } from '#lib/customers.js';
	import CustomerCardList from '#lib/components/CustomerCardList.svelte';
	import CustomerFilters from '#lib/components/CustomerFilters.svelte';
	import CustomerSummary from '#lib/components/CustomerSummary.svelte';
	import CustomerTable from '#lib/components/CustomerTable.svelte';
	import EmptyState from '#lib/components/EmptyState.svelte';
	import ErrorState from '#lib/components/ErrorState.svelte';
	import LoadingState from '#lib/components/LoadingState.svelte';
	import type { Customer, StatusFilter } from '#lib/types.js';

	type LoadState = 'loading' | 'error' | 'ready';

	const FALLBACK_ERROR = 'Ocurrió un error inesperado. Inténtalo de nuevo.';

	let customers = $state<Customer[]>([]);
	let loadState = $state<LoadState>('loading');
	let errorMessage = $state('');
	let statusFilter = $state<StatusFilter>('ALL');
	let searchQuery = $state('');
	let directoryHeading = $state<HTMLHeadingElement>();
	let inFlight = false; // Not reactive: prevents concurrent requests.

	const visibleCustomers = $derived(filterCustomers(customers, statusFilter, searchQuery));
	const showDirectoryData = $derived(loadState === 'ready' && customers.length > 0);
	const liveMessage = $derived.by(() => {
		if (loadState === 'loading') return 'Cargando clientes…';
		if (loadState === 'error') return '';
		if (customers.length === 0) return 'Aún no hay clientes registrados.';

		const total = customers.length;

		return `Mostrando ${visibleCustomers.length} de ${total} ${total === 1 ? 'cliente' : 'clientes'}`;
	});

	async function loadCustomers(): Promise<void> {
		if (inFlight) return;

		inFlight = true;
		loadState = 'loading';

		try {
			customers = await listCustomers(PUBLIC_API_BASE_URL);
			loadState = 'ready';
		} catch (error) {
			customers = [];
			errorMessage = error instanceof ApiError ? error.message : FALLBACK_ERROR;
			loadState = 'error';
		} finally {
			inFlight = false;
		}
	}

	function retry(): void {
		directoryHeading?.focus();
		void loadCustomers();
	}

	function clearFilters(): void {
		statusFilter = 'ALL';
		searchQuery = '';
		void tick().then(() => directoryHeading?.focus());
	}

	onMount(() => {
		void loadCustomers();
	});
</script>

<svelte:head><title>Clientes · Customer Dashboard</title></svelte:head>

<div class="space-y-6 md:space-y-8">
	<div>
		<h1 class="text-2xl font-semibold tracking-tight text-ink md:text-3xl">Clientes</h1>
		<p class="mt-2 text-sm text-muted-strong md:text-base">
			Consulta los datos y el estado de los clientes registrados.
		</p>
	</div>

	{#if loadState === 'ready'}
		<CustomerSummary {customers} />
	{:else if loadState === 'loading'}
		<LoadingState variant="summary" />
	{/if}

	<section
		aria-labelledby="directory-title"
		class="rounded-xl border border-line bg-surface shadow-xs"
	>
		<div class="space-y-4 p-4 md:p-6">
			<div>
				<h2
					id="directory-title"
					bind:this={directoryHeading}
					tabindex="-1"
					class="w-fit rounded-md text-lg font-semibold text-ink focus:outline-2 focus:outline-offset-4 focus:outline-accent"
				>
					Directorio de clientes
				</h2>
				<p class="mt-1 text-sm text-muted">
					{showDirectoryData
						? 'Busca por nombre o email y filtra por estado.'
						: 'Listado de clientes registrados.'}
				</p>
			</div>

			{#if showDirectoryData}
				<CustomerFilters bind:status={statusFilter} bind:query={searchQuery} />
			{/if}

			<p
				aria-live="polite"
				aria-atomic="true"
				class={showDirectoryData ? 'text-sm text-muted' : 'sr-only'}
			>
				{liveMessage}
			</p>
		</div>

		<div aria-busy={loadState === 'loading'} class="border-t border-line">
			{#if loadState === 'loading'}
				<LoadingState variant="list" />
			{:else if loadState === 'error'}
				<ErrorState message={errorMessage} onRetry={retry} />
			{:else if customers.length === 0}
				<EmptyState variant="no-data" />
			{:else if visibleCustomers.length === 0}
				<EmptyState variant="no-results" onClearFilters={clearFilters} />
			{:else}
				<CustomerTable customers={visibleCustomers} />
				<div class="p-4 md:hidden">
					<CustomerCardList customers={visibleCustomers} />
				</div>
			{/if}
		</div>
	</section>
</div>
