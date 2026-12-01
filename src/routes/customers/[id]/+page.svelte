<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import EmailText from '#lib/components/EmailText.svelte';
	import StatusBadge from '#lib/components/StatusBadge.svelte';
	import { formatDateTime, getInitials } from '#lib/format.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const customer = $derived(data.customer);

	let hydrated = $state(false);

	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head><title>{customer.name} · Customer Dashboard</title></svelte:head>

<div class="mx-auto w-full max-w-4xl">
	<a
		href={resolve('/')}
		class="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-muted-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
			<path d="M19 12H5" />
			<path d="m12 19-7-7 7-7" />
		</svg>
		Volver al dashboard
	</a>

	<article
		aria-labelledby="customer-name"
		class="mt-4 rounded-xl border border-line bg-surface shadow-xs md:mt-6"
	>
		<div
			class="flex flex-col gap-4 border-b border-line p-4 md:flex-row md:items-center md:justify-between md:p-6"
		>
			<div class="flex min-w-0 items-center gap-4">
				<span
					aria-hidden="true"
					class="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
				>
					{getInitials(customer.name)}
				</span>
				<h1 id="customer-name" class="text-2xl font-semibold wrap-anywhere text-ink">
					{customer.name}
				</h1>
			</div>
			<div class="shrink-0">
				<StatusBadge status={customer.status} />
			</div>
		</div>

		<dl class="grid grid-cols-1 gap-x-6 gap-y-4 p-4 text-sm md:grid-cols-2 md:p-6">
			<div>
				<dt class="text-muted">Email</dt>
				<dd class="mt-1 min-h-5 wrap-anywhere text-ink">
					<EmailText email={customer.email} />
				</dd>
			</div>

			<div>
				<dt class="text-muted">Fecha de registro</dt>
				<dd class="mt-1 min-h-5 wrap-anywhere text-ink">
					<time datetime={customer.created_at}>
						{hydrated ? formatDateTime(customer.created_at) : ''}
					</time>
				</dd>
			</div>

			<div>
				<dt class="text-muted">ID de cliente</dt>
				<dd class="mt-1 min-h-5 wrap-anywhere text-ink">
					<span class="font-mono text-xs">{customer.id}</span>
				</dd>
			</div>
		</dl>
	</article>
</div>
