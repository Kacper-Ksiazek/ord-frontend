<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import type { ProgressBarProps, ProgressBarTone } from './progress-bar.types';

	let {
		value,
		max = 100,
		label,
		tone = 'ink',
		size = 'md',
		class: className = ''
	}: ProgressBarProps = $props();

	const FILL_CLASSES: Record<ProgressBarTone, string> = {
		ink: 'bg-ink',
		'score-low': 'bg-score-low',
		'score-low-medium': 'bg-score-low-medium',
		'score-medium': 'bg-score-medium',
		'score-high': 'bg-score-high',
		'score-perfect': 'bg-score-perfect'
	};

	const percent = $derived(max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0);
</script>

<div
	class={cn(
		'w-full overflow-hidden rounded-full bg-accent-soft',
		size === 'sm' ? 'h-1.5' : 'h-2',
		className
	)}
	role="progressbar"
	aria-label={label}
	aria-valuemin={0}
	aria-valuemax={max}
	aria-valuenow={value}
>
	<div class={cn('h-full rounded-full', FILL_CLASSES[tone])} style:width="{percent}%"></div>
</div>
