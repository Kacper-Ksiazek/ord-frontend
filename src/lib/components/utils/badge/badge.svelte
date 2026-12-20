<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils/cn';
	import type { TabsSupportedTailwindColor } from '$lib/components/navigation/tabs/tabs.types';

	interface Props {
		color?: TabsSupportedTailwindColor;
		class?: string;
		children: Snippet;
	}

	const { color = 'gray', class: className = '', children }: Props = $props();

	const colorClasses: Record<TabsSupportedTailwindColor, string> = {
		primary: 'bg-accent-soft text-ink',
		gray: 'bg-accent-soft text-ink-muted',
		red: 'bg-danger/10 text-danger',
		blue: 'bg-info/10 text-info',
		green: 'bg-score-high-soft text-ink',
		purple: 'bg-line text-ink',
		yellow: 'bg-highlight text-ink',
		orange: 'bg-score-low-medium-soft text-ink'
	};
</script>

<span
	class={cn(
		'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
		colorClasses[color],
		className
	)}
>
	{@render children()}
</span>
