<script lang="ts">
	import { splitEmail } from '#lib/format.js';

	let { email }: { email: string } = $props();

	const parts = $derived(splitEmail(email));
</script>

{#if parts}{parts.local}@<wbr />{parts.domain}{:else}{email}{/if}
