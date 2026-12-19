<script lang="ts">
	import { ArrowUp, ArrowDown } from 'lucide-svelte';
	import { cn } from '$lib/utils/cn';

	interface ScoreDiffIndicatorProps {
		currentScore: number | null;
		averageScore: number;
		class?: string;
	}

	let { currentScore, averageScore, class: className = '' }: ScoreDiffIndicatorProps = $props();

	const diff = $derived(currentScore !== null ? currentScore - averageScore : null);
	const isPositive = $derived(diff !== null && diff > 0);
	const isNegative = $derived(diff !== null && diff < 0);
	const diffValue = $derived(diff !== null ? Math.abs(diff).toFixed(1) : null);
</script>

{#if diffValue !== null && diff !== 0}
	<span
		class={cn(
			'inline-flex items-center gap-0.5 text-sm font-medium tabular-nums text-ink-body',
			className
		)}
	>
		{#if isPositive}
			<ArrowUp class="size-3.5 text-score-high" aria-hidden="true" />
		{:else if isNegative}
			<ArrowDown class="size-3.5 text-danger" aria-hidden="true" />
		{/if}
		{diffValue}
	</span>
{/if}
