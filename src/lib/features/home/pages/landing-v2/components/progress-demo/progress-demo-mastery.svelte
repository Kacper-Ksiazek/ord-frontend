<script lang="ts">
	import { scrollReveal } from '$lib/attachments';
	import { GraduationCap } from 'lucide-svelte';
	import {
		MASTERY_LEVEL_BG,
		MASTERY_LEVEL_LABELS,
		type DemoProgressOverview,
		type MasteryLevel
	} from './progress-demo-data';

	interface Props {
		mastery: DemoProgressOverview['mastery'];
	}

	let { mastery }: Props = $props();

	const levels = [0, 1, 2, 3, 4, 5] as const satisfies readonly MasteryLevel[];
	const total = $derived(mastery.distribution.reduce((sum, count) => sum + count, 0));
	const masteredPercent = $derived(Math.round((mastery.masteredTotal / total) * 100));
</script>

<section
	class="flex flex-col gap-4 rounded-card border border-line bg-surface p-5"
	{@attach scrollReveal()}
>
	<header class="flex items-start justify-between gap-3">
		<div class="flex min-w-0 items-start gap-2">
			<GraduationCap class="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden="true" />
			<div class="min-w-0">
				<h3 class="text-base font-semibold tracking-tight text-ink">Vocabulary mastery</h3>
				<p class="text-sm text-ink-muted">
					{total} words · {masteredPercent}% mastered · +{mastery.masteredThisWeek} this week
				</p>
			</div>
		</div>
	</header>

	<div
		class="h-3 w-full overflow-hidden rounded-full bg-line-subtle"
		role="img"
		aria-label="Words by mastery level"
	>
		<!-- One strip grows as a whole, so the stacked segments stay joined while it animates. -->
		<div data-reveal-bar class="flex h-full w-full">
			{#each levels as level (level)}
				{#if mastery.distribution[level] > 0}
					<div
						class={MASTERY_LEVEL_BG[level]}
						style:width="{(mastery.distribution[level] / total) * 100}%"
						title="{MASTERY_LEVEL_LABELS[level]}: {mastery.distribution[level]}"
					></div>
				{/if}
			{/each}
		</div>
	</div>

	<dl class="grid grid-cols-3 gap-x-4 gap-y-3 sm:grid-cols-6">
		{#each levels as level (level)}
			<div class="flex flex-col gap-0.5">
				<dt class="flex items-center gap-1.5 text-xs text-ink-muted">
					<span class="size-2 shrink-0 rounded-full {MASTERY_LEVEL_BG[level]}"></span>
					{MASTERY_LEVEL_LABELS[level]}
				</dt>
				<dd class="text-lg font-semibold text-ink tabular-nums">
					{mastery.distribution[level]}
				</dd>
			</div>
		{/each}
	</dl>
</section>
