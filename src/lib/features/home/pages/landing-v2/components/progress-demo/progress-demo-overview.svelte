<script lang="ts">
	import { scrollReveal } from '$lib/attachments';
	import { Flame, Play, RotateCcw, Zap } from 'lucide-svelte';
	import { cn } from '$lib/utils/cn';
	import type { DemoProgressOverview } from './progress-demo-data';

	interface Props {
		overview: DemoProgressOverview;
	}

	let { overview }: Props = $props();

	const levelPercent = $derived(
		Math.round((overview.xp.xpIntoLevel / overview.xp.xpForNextLevel) * 100)
	);
	const maxDayXp = $derived(Math.max(...overview.streak.lastDays.map((day) => day.xp), 1));
	const numberFormat = new Intl.NumberFormat('en');

	const cardClass = 'flex flex-col gap-4 rounded-card border border-line bg-surface p-5';
	const labelClass = 'text-xs font-medium tracking-wide text-ink-muted uppercase';
</script>

<div class="grid grid-cols-1 gap-4 md:grid-cols-3" {@attach scrollReveal({ interval: 0.1 })}>
	<!-- XP & level -->
	<section data-reveal class={cardClass} aria-label="Experience">
		<div class="flex items-center justify-between">
			<span class={labelClass}>Level</span>
			<span
				class="inline-flex items-center gap-1 rounded-full bg-highlight px-2 py-0.5 text-xs font-semibold text-ink tabular-nums"
			>
				<Zap class="size-3.5" aria-hidden="true" />+{overview.xp.today} XP today
			</span>
		</div>
		<div class="flex items-baseline gap-3">
			<span class="text-4xl font-bold tracking-tight text-ink tabular-nums">
				{overview.xp.level}
			</span>
			<span class="text-sm text-ink-muted tabular-nums">
				{numberFormat.format(overview.xp.total)} XP total
			</span>
		</div>
		<div class="flex flex-col gap-1.5">
			<div
				class="h-2 w-full overflow-hidden rounded-full bg-accent-soft"
				role="progressbar"
				aria-valuemin={0}
				aria-valuemax={overview.xp.xpForNextLevel}
				aria-valuenow={overview.xp.xpIntoLevel}
				aria-label="Progress to level {overview.xp.level + 1}"
			>
				<div data-reveal-bar class="h-full rounded-full bg-ink" style:width="{levelPercent}%"></div>
			</div>
			<p class="text-xs text-ink-muted tabular-nums">
				{overview.xp.xpIntoLevel} / {numberFormat.format(overview.xp.xpForNextLevel)} XP to level
				{overview.xp.level + 1}
			</p>
		</div>
	</section>

	<!-- Streak -->
	<section data-reveal class={cardClass} aria-label="Streak">
		<div class="flex items-center justify-between">
			<span class={labelClass}>Streak</span>
			<span class="text-xs text-ink-muted tabular-nums">Best: {overview.streak.longest} days</span>
		</div>
		<div class="flex items-baseline gap-2">
			<Flame
				class={cn(
					'size-7 self-center',
					overview.streak.activeToday ? 'text-accent' : 'text-ink-subtle'
				)}
				aria-hidden="true"
			/>
			<span class="text-4xl font-bold tracking-tight text-ink tabular-nums">
				{overview.streak.current}
			</span>
			<span class="text-sm text-ink-muted">days in a row</span>
		</div>
		<div class="flex h-10 items-end gap-1" aria-label="XP per day, last 14 days">
			{#each overview.streak.lastDays as day (day.date)}
				<div
					class={cn('flex-1 rounded-sm', day.xp === 0 ? 'bg-line-subtle' : 'bg-score-perfect')}
					style:height={day.xp === 0 ? '4px' : `${Math.max(18, (day.xp / maxDayXp) * 100)}%`}
					title="{day.date}: {day.xp} XP"
				></div>
			{/each}
		</div>
	</section>

	<!-- Review queue -->
	<section data-reveal class={cn(cardClass, 'justify-between')} aria-label="Review queue">
		<div class="flex items-center justify-between">
			<span class={labelClass}>Due for review</span>
			<RotateCcw class="size-4 text-ink-muted" aria-hidden="true" />
		</div>
		<div class="flex items-baseline gap-2">
			<span class="text-4xl font-bold tracking-tight text-ink tabular-nums">
				{overview.mastery.dueToday}
			</span>
			<span class="text-sm text-ink-muted">words waiting today</span>
		</div>
		<button
			type="button"
			class="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold whitespace-nowrap text-canvas transition-colors hover:bg-ink/90 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none"
		>
			<Play class="size-4" aria-hidden="true" />
			Start review
		</button>
	</section>
</div>
