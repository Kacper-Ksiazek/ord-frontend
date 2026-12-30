<script lang="ts">
	import { E2E_TEST_IDS } from '$home/testing/test-ids';
	import { Flame, Zap } from 'lucide-svelte';
	import { Pill, ProgressBar } from '$lib/components/data-display';
	import { cn } from '$lib/utils/cn';
	import { getLocale } from '$lib/paraglide/runtime';
	import * as m from '$lib/paraglide/messages.js';
	import type { ProgressOverviewView } from './normalize-progress-overview';

	interface Props {
		overview: Pick<ProgressOverviewView, 'xp' | 'streak'>;
	}

	let { overview }: Props = $props();

	const nextLevel = $derived(overview.xp.level + 1);
	const maxDayXp = $derived(Math.max(...overview.streak.lastDays.map((day) => day.xp), 1));
	const activeDays = $derived(overview.streak.lastDays.filter((day) => day.xp > 0).length);

	const numberFormat = $derived(new Intl.NumberFormat(getLocale()));
	const weekdayFormat = $derived(
		new Intl.DateTimeFormat(getLocale(), { weekday: 'narrow', timeZone: 'UTC' })
	);
	const dayFormat = $derived(
		new Intl.DateTimeFormat(getLocale(), { day: 'numeric', month: 'short', timeZone: 'UTC' })
	);

	/** Active days get a stronger fill the more XP they earned; idle days stay an outline. */
	const dayTone = (xp: number) => {
		if (xp === 0) return 'border border-line bg-transparent';

		const share = xp / maxDayXp;

		if (share > 0.66) return 'bg-score-perfect';
		if (share > 0.33) return 'bg-score-perfect/70';

		return 'bg-score-perfect/40';
	};
</script>

<section
	data-testid={E2E_TEST_IDS.landingV2.progress.overview}
	class="grid grid-cols-1 divide-y divide-line-subtle rounded-card border border-line bg-surface md:grid-cols-2 md:divide-x md:divide-y-0"
	aria-label={m['features.home.landing-v2.progress.title']()}
>
	<!-- Level & XP -->
	<div class="flex flex-col gap-4 p-5">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h3 class="text-xl font-semibold tracking-tight text-ink tabular-nums">
				{m['features.home.landing-v2.progress.level']({ level: overview.xp.level })}
			</h3>
			<Pill tone="highlight" icon={Zap} class="font-semibold">
				{m['features.home.landing-v2.progress.xp_today']({ xp: overview.xp.today })}
			</Pill>
		</div>
		<div class="flex flex-col gap-2">
			<ProgressBar
				label={m['features.home.landing-v2.progress.xp_bar_label']({ level: nextLevel })}
				value={overview.xp.xpIntoLevel}
				max={overview.xp.xpForNextLevel}
			/>
			<div
				class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs text-ink-muted tabular-nums"
			>
				<span>
					{m['features.home.landing-v2.progress.xp_to_next']({
						current: numberFormat.format(overview.xp.xpIntoLevel),
						target: numberFormat.format(overview.xp.xpForNextLevel),
						level: nextLevel
					})}
				</span>
				<span>
					{m['features.home.landing-v2.progress.xp_total']({
						xp: numberFormat.format(overview.xp.total)
					})}
				</span>
			</div>
		</div>
	</div>

	<!-- Streak: a 14-day calendar strip rather than a chart -->
	<div class="flex flex-col gap-4 p-5">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h3 class="flex items-center gap-1.5 text-xl font-semibold tracking-tight text-ink tabular-nums">
				<Flame
					class={cn('size-5', overview.streak.activeToday ? 'text-accent' : 'text-ink-subtle')}
					aria-hidden="true"
				/>
				{m['features.home.landing-v2.progress.streak']({ count: overview.streak.current })}
			</h3>
			<span class="text-xs text-ink-muted tabular-nums">
				{overview.streak.longest === 1
					? m['features.home.landing-v2.progress.streak_best_one']({
							count: overview.streak.longest
						})
					: m['features.home.landing-v2.progress.streak_best']({
							count: overview.streak.longest
						})}
			</span>
		</div>
		<ol
			class="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1"
			aria-label={m['features.home.landing-v2.progress.streak_days_label']({
				total: overview.streak.lastDays.length,
				active: activeDays
			})}
		>
			{#each overview.streak.lastDays as day (day.date)}
				{@const date = new Date(`${day.date}T00:00:00Z`)}
				<li class="flex flex-col items-center gap-1">
					<span
						class={cn('aspect-square w-full max-w-6 rounded-chip', dayTone(day.xp))}
						title="{dayFormat.format(date)}: {day.xp} XP"
					></span>
					<span class="text-xs leading-none text-ink-muted" aria-hidden="true">
						{weekdayFormat.format(date)}
					</span>
					<span class="sr-only">{dayFormat.format(date)}: {day.xp} XP</span>
				</li>
			{/each}
		</ol>
	</div>
</section>
