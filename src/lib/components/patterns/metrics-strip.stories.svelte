<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Flame, Zap } from 'lucide-svelte';
	import { Pill, ProgressBar } from '$lib/components/data-display';
	import { Panel } from '$lib/components/layout';
	import { PATTERN_TOTALS } from './patterns.fixtures';

	const { Story } = defineMeta({
		title: 'Patterns/Metrics strip',
		tags: ['autodocs'],
		parameters: {
			layout: 'padded',
			docs: {
				description: {
					component:
						'Related metrics share **one** panel split by dividers, not one card each: stacked on phones, side by side from `md`. Mirrors the landing v2 overview.'
				}
			}
		}
	});
</script>

<Story name="Two metrics">
	<Panel
		padding="none"
		class="grid grid-cols-1 gap-0 divide-y divide-line-subtle md:grid-cols-2 md:divide-x md:divide-y-0"
		aria-label="Your progress"
	>
		<div class="flex flex-col gap-4 p-5">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<h3 class="heading-5 tabular-nums">Level 12</h3>
				<Pill tone="highlight" icon={Zap} class="font-semibold">+45 XP today</Pill>
			</div>
			<div class="flex flex-col gap-2">
				<ProgressBar label="Progress to level 13" value={640} max={1000} />
				<div
					class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs text-ink-muted tabular-nums"
				>
					<span>640 / 1,000 XP to level 13</span>
					<span>12,480 XP total</span>
				</div>
			</div>
		</div>

		<div class="flex flex-col gap-4 p-5">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<h3 class="flex items-center gap-1.5 heading-5 tabular-nums">
					<Flame class="size-5 text-accent" aria-hidden="true" />
					9-day streak
				</h3>
				<span class="text-xs text-ink-muted tabular-nums">Best: 21 days</span>
			</div>
			<p class="text-sm text-ink-muted">Practice today to keep it going.</p>
		</div>
	</Panel>
</Story>

<Story name="Three metrics">
	<Panel
		padding="none"
		class="grid grid-cols-1 gap-0 divide-y divide-line-subtle md:grid-cols-3 md:divide-x md:divide-y-0"
		aria-label="Totals"
	>
		{#each PATTERN_TOTALS as metric (metric.label)}
			<div class="flex flex-col gap-1 p-5">
				<p class="text-xs font-medium tracking-wide text-ink-muted uppercase">{metric.label}</p>
				<p class="heading-5 tabular-nums">{metric.value}</p>
				<p class="caption tabular-nums">{metric.meta}</p>
			</div>
		{/each}
	</Panel>
</Story>
