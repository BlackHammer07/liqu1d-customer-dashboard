<script lang="ts">
	import { STATUS_META } from '#lib/customers.js';
	import type { CustomerStatus } from '#lib/types.js';

	let { status }: { status: CustomerStatus } = $props();
</script>

<span
	class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap {STATUS_META[
		status
	].badgeClass}"
>
	<span aria-hidden="true" class="size-1.5 shrink-0 rounded-full {STATUS_META[status].dotClass}"
	></span>
	{STATUS_META[status].label}
</span>
