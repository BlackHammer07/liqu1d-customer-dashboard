<script lang="ts">
	let { variant }: { variant: 'summary' | 'list' } = $props();

	const summaryCards = Array.from({ length: 4 }, (_, index) => index);
	const listRows = Array.from({ length: 5 }, (_, index) => index);
	const cardRows = Array.from({ length: 3 }, (_, index) => index);
</script>

{#if variant === 'summary'}
	<div
		aria-hidden="true"
		class="grid animate-pulse grid-cols-2 gap-4 motion-reduce:animate-none lg:grid-cols-4"
	>
		{#each summaryCards as card (card)}
			<div class="rounded-xl border border-line bg-surface p-4 shadow-xs md:p-5">
				<div class="flex min-h-10 items-start justify-between gap-3">
					<div class="h-4 w-24 max-w-full rounded bg-line"></div>
					<div class="size-9 shrink-0 rounded-lg bg-line"></div>
				</div>
				<div class="mt-2 h-9 w-16 rounded bg-line"></div>
			</div>
		{/each}
	</div>
{:else}
	<div>
		<p role="status" class="sr-only">Cargando clientes…</p>
		<div aria-hidden="true" class="animate-pulse motion-reduce:animate-none">
			<div class="hidden md:block">
				{#each listRows as row (row)}
					<div
						class="flex items-center gap-4 border-b border-line px-4 py-4 last:border-b-0 lg:px-6"
					>
						<div class="size-9 shrink-0 rounded-full bg-line"></div>
						<div class="min-w-0 flex-1">
							<div class="h-4 w-40 max-w-full rounded bg-line"></div>
							<div class="mt-2 h-3 w-56 max-w-full rounded bg-line"></div>
						</div>
						<div class="h-5 w-20 shrink-0 rounded-full bg-line"></div>
						<div class="h-4 w-24 shrink-0 rounded bg-line"></div>
					</div>
				{/each}
			</div>

			<ul class="space-y-3 md:hidden">
				{#each cardRows as row (row)}
					<li class="rounded-lg border border-line bg-surface p-4">
						<div class="flex items-start gap-3">
							<div class="size-9 shrink-0 rounded-full bg-line"></div>
							<div class="min-w-0 flex-1">
								<div class="h-4 w-32 max-w-full rounded bg-line"></div>
								<div class="mt-2 h-3 w-44 max-w-full rounded bg-line"></div>
							</div>
						</div>
						<div class="mt-3 grid grid-cols-2 gap-3 border-t border-line pt-3">
							<div>
								<div class="h-3 w-16 max-w-full rounded bg-line"></div>
								<div class="mt-2 h-5 w-20 rounded-full bg-line"></div>
							</div>
							<div class="flex flex-col items-end">
								<div class="h-3 w-24 max-w-full rounded bg-line"></div>
								<div class="mt-2 h-4 w-20 rounded bg-line"></div>
							</div>
						</div>
						<div class="mt-3 h-9 w-full rounded-lg bg-line"></div>
					</li>
				{/each}
			</ul>
		</div>
	</div>
{/if}
