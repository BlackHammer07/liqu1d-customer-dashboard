<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatDate, getInitials } from '#lib/format.js';
	import EmailText from './EmailText.svelte';
	import StatusBadge from './StatusBadge.svelte';
	import type { Customer } from '#lib/types.js';

	let { customers }: { customers: readonly Customer[] } = $props();
</script>

<div class="hidden md:block">
	<table class="w-full table-fixed text-left text-sm">
		<caption class="sr-only">Directorio de clientes</caption>
		<colgroup>
			<col />
			<col class="w-36" />
			<col class="w-40" />
			<col class="w-36 lg:w-40" />
		</colgroup>
		<thead class="bg-canvas">
			<tr class="border-b border-line">
				<th
					scope="col"
					class="px-4 py-3 text-xs font-medium tracking-wide text-muted-strong uppercase lg:px-6"
				>
					Cliente
				</th>
				<th
					scope="col"
					class="px-4 py-3 text-xs font-medium tracking-wide text-muted-strong uppercase lg:px-6"
				>
					Estado
				</th>
				<th
					scope="col"
					class="px-4 py-3 text-xs font-medium tracking-wide text-muted-strong uppercase lg:px-6"
				>
					Fecha de registro
				</th>
				<th
					scope="col"
					class="px-4 py-3 text-right text-xs font-medium tracking-wide text-muted-strong uppercase lg:px-6"
				>
					Acciones
				</th>
			</tr>
		</thead>
		<tbody>
			{#each customers as customer (customer.id)}
				<tr class="border-b border-line last:border-b-0 hover:bg-canvas/60">
					<th scope="row" class="px-4 py-4 align-middle font-normal lg:px-6">
						<div class="flex min-w-0 items-center gap-3">
							<span
								aria-hidden="true"
								class="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
							>
								{getInitials(customer.name)}
							</span>
							<div class="min-w-0">
								<p class="font-medium wrap-anywhere text-ink">{customer.name}</p>
								<p class="wrap-anywhere text-muted"><EmailText email={customer.email} /></p>
							</div>
						</div>
					</th>
					<td class="px-4 py-4 align-middle lg:px-6">
						<StatusBadge status={customer.status} />
					</td>
					<td class="px-4 py-4 align-middle lg:px-6">
						<time datetime={customer.created_at} class="text-muted">
							{formatDate(customer.created_at)}
						</time>
					</td>
					<td class="px-4 py-4 text-right align-middle lg:px-6">
						<a
							href={resolve('/customers/[id]', { id: customer.id })}
							aria-label="Ver detalle de {customer.name}"
							class="inline-flex items-center justify-center rounded-lg border border-control bg-surface px-3 py-1.5 text-sm font-medium whitespace-nowrap text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
						>
							Ver detalle
						</a>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
