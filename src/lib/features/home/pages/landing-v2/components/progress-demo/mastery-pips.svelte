<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';
	import { masteryLevelLabel } from './mastery-labels';
	import { MASTERY_LEVEL_BG, MASTERY_MAX_LEVEL, type MasteryLevel } from './progress-demo-data';

	interface Props {
		level: MasteryLevel;
		class?: string;
	}

	let { level, class: className = '' }: Props = $props();

	const pips = Array.from({ length: MASTERY_MAX_LEVEL }, (_, index) => index + 1);
</script>

<span
	class={cn('inline-flex items-center gap-1', className)}
	role="img"
	aria-label={m['features.home.landing-v2.progress.mastery_pips_label']({
		level,
		max: MASTERY_MAX_LEVEL,
		label: masteryLevelLabel(level)
	})}
>
	{#each pips as pip (pip)}
		<span
			class={cn('h-1.5 w-4 rounded-full', pip <= level ? MASTERY_LEVEL_BG[level] : 'bg-line-subtle')}
		></span>
	{/each}
</span>
