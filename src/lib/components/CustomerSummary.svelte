<script lang="ts">
	import { summarizeCustomers } from '#lib/customers.js';
	import type { Customer } from '#lib/types.js';

	let { customers }: { customers: readonly Customer[] } = $props();

	const counts = $derived(summarizeCustomers(customers));
</script>

<section aria-label="Resumen de clientes">
	<dl class="grid grid-cols-2 gap-4 lg:grid-cols-4">
		<div class="rounded-xl border border-line bg-surface p-4 shadow-xs md:p-5">
			<dt class="flex min-h-10 items-start justify-between gap-3 text-sm font-medium text-muted">
				<span>Total de clientes</span>
				<span
					aria-hidden="true"
					class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="size-5"
						aria-hidden="true"
						focusable="false"
					>
						<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
						<circle cx="9" cy="7" r="4" />
						<path d="M22 21v-2a4 4 0 0 0-3-3.87" />
						<path d="M16 3.13a4 4 0 0 1 0 7.75" />
					</svg>
				</span>
			</dt>
			<dd class="mt-2 text-3xl font-semibold tracking-tight text-ink tabular-nums">
				{counts.total}
			</dd>
		</div>

		<div class="rounded-xl border border-line bg-surface p-4 shadow-xs md:p-5">
			<dt class="flex min-h-10 items-start justify-between gap-3 text-sm font-medium text-muted">
				<span>Activos</span>
				<span
					aria-hidden="true"
					class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-700"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="size-5"
						aria-hidden="true"
						focusable="false"
					>
						<circle cx="12" cy="12" r="10" />
						<path d="m9 12 2 2 4-4" />
					</svg>
				</span>
			</dt>
			<dd class="mt-2 text-3xl font-semibold tracking-tight text-ink tabular-nums">
				{counts.ACTIVE}
			</dd>
		</div>

		<div class="rounded-xl border border-line bg-surface p-4 shadow-xs md:p-5">
			<dt class="flex min-h-10 items-start justify-between gap-3 text-sm font-medium text-muted">
				<span>Pendientes</span>
				<span
					aria-hidden="true"
					class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="size-5"
						aria-hidden="true"
						focusable="false"
					>
						<circle cx="12" cy="12" r="10" />
						<path d="M12 6v6l4 2" />
					</svg>
				</span>
			</dt>
			<dd class="mt-2 text-3xl font-semibold tracking-tight text-ink tabular-nums">
				{counts.PENDING}
			</dd>
		</div>

		<div class="rounded-xl border border-line bg-surface p-4 shadow-xs md:p-5">
			<dt class="flex min-h-10 items-start justify-between gap-3 text-sm font-medium text-muted">
				<span>Bloqueados</span>
				<span
					aria-hidden="true"
					class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="size-5"
						aria-hidden="true"
						focusable="false"
					>
						<circle cx="12" cy="12" r="10" />
						<path d="m4.9 4.9 14.2 14.2" />
					</svg>
				</span>
			</dt>
			<dd class="mt-2 text-3xl font-semibold tracking-tight text-ink tabular-nums">
				{counts.BLOCKED}
			</dd>
		</div>
	</dl>
</section>
