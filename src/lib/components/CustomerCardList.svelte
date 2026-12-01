<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatDate, getInitials } from '#lib/format.js';
	import EmailText from './EmailText.svelte';
	import StatusBadge from './StatusBadge.svelte';
	import type { Customer } from '#lib/types.js';

	let { customers }: { customers: readonly Customer[] } = $props();
</script>

<ul class="space-y-3 md:hidden">
	{#each customers as customer (customer.id)}
		<li class="rounded-lg border border-line bg-surface p-4">
			<div class="flex items-start gap-3">
				<span
					aria-hidden="true"
					class="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
				>
					{getInitials(customer.name)}
				</span>
				<div class="min-w-0 flex-1">
					<p class="font-medium wrap-anywhere text-ink">{customer.name}</p>
					<p class="text-sm wrap-anywhere text-muted"><EmailText email={customer.email} /></p>
				</div>
			</div>
			<dl class="mt-3 grid grid-cols-2 gap-3 border-t border-line pt-3 text-sm">
				<div>
					<dt class="text-muted">Estado</dt>
					<dd class="mt-1"><StatusBadge status={customer.status} /></dd>
				</div>
				<div class="text-right">
					<dt class="text-muted">Fecha de registro</dt>
					<dd class="mt-1 text-ink">
						<time datetime={customer.created_at}>{formatDate(customer.created_at)}</time>
					</dd>
				</div>
			</dl>
			<a
				href={resolve('/customers/[id]', { id: customer.id })}
				aria-label="Ver detalle de {customer.name}"
				class="mt-3 inline-flex w-full items-center justify-center rounded-lg border border-control bg-surface px-3 py-2 text-sm font-medium whitespace-nowrap text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
			>
				Ver detalle
			</a>
		</li>
	{/each}
</ul>
