<script lang="ts">
	import { formatDate, getInitials } from '#lib/format.js';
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
					<p class="text-sm wrap-anywhere text-muted">{customer.email}</p>
				</div>
				<div class="shrink-0">
					<StatusBadge status={customer.status} />
				</div>
			</div>
			<dl class="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm">
				<dt class="text-muted">Fecha de registro</dt>
				<dd class="text-ink">
					<time datetime={customer.created_at}>{formatDate(customer.created_at)}</time>
				</dd>
			</dl>
		</li>
	{/each}
</ul>
