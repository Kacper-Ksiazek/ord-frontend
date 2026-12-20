<script lang="ts">
	import { Check } from 'lucide-svelte';
	import { cn } from '$lib/utils/cn';

	interface Props {
		checked: boolean;
		class?: string;
	}

	const { checked, class: className = '' }: Props = $props();
</script>

<!-- Decorative box: the selection semantics live on the control that wraps it. -->
<span
	class={cn(
		'flex size-5 shrink-0 items-center justify-center rounded-chip border-2 transition-colors',
		checked ? 'border-ink bg-ink text-on-ink' : 'border-line bg-surface',
		className
	)}
	aria-hidden="true"
>
	{#if checked}
		<Check class="size-3.5" strokeWidth={3} />
	{/if}
</span>
