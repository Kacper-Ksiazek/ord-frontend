<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import type { PillProps, PillTone } from './pill.types';

	let { tone = 'neutral', icon: Icon, class: className = '', children }: PillProps = $props();

	const TONE_CLASSES: Record<PillTone, string> = {
		neutral: 'bg-accent-soft text-ink-muted',
		highlight: 'bg-highlight text-ink',
		'score-low': 'bg-score-low-soft text-ink',
		'score-low-medium': 'bg-score-low-medium-soft text-ink',
		'score-medium': 'bg-score-medium-soft text-ink',
		'score-high': 'bg-score-high-soft text-ink',
		'score-perfect': 'bg-score-perfect-soft text-ink'
	};
</script>

<span
	class={cn(
		'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums',
		TONE_CLASSES[tone],
		className
	)}
>
	{#if Icon}
		<Icon class="size-3.5 shrink-0" aria-hidden="true" />
	{/if}
	{@render children()}
</span>
