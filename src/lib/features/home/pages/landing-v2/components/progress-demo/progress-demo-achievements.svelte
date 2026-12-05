<script lang="ts">
	import { scrollReveal } from '$lib/attachments';
	import { CircleCheck, Trophy } from 'lucide-svelte';
	import { cn } from '$lib/utils/cn';
	import type { DemoAchievement, DemoAchievementPeriod } from './progress-demo-data';

	interface Props {
		achievements: DemoAchievement[];
	}

	let { achievements }: Props = $props();

	const PERIOD_LABELS: Record<DemoAchievementPeriod, string> = {
		DAY: 'Today',
		WEEK: 'This week'
	};
	const periods: DemoAchievementPeriod[] = ['DAY', 'WEEK'];
</script>

<section
	class="flex flex-col gap-4 rounded-card border border-line bg-surface p-5"
	{@attach scrollReveal()}
>
	<header class="flex items-start gap-2">
		<Trophy class="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden="true" />
		<div class="min-w-0">
			<h3 class="text-base font-semibold tracking-tight text-ink">Goals</h3>
			<p class="text-sm text-ink-muted">Each goal pays its bonus once per day or week.</p>
		</div>
	</header>

	{#each periods as period (period)}
		<div class="flex flex-col gap-3">
			<span class="text-xs font-medium tracking-wide text-ink-muted uppercase">
				{PERIOD_LABELS[period]}
			</span>
			{#each achievements.filter((achievement) => achievement.period === period) as achievement (achievement.code)}
				{@const isUnlocked = achievement.unlockedAt !== null}
				{@const percent = Math.min(100, (achievement.progress / achievement.target) * 100)}
				<div class="flex flex-col gap-1.5">
					<div class="flex items-center justify-between gap-2 text-sm">
						<span class={cn('flex items-center gap-1.5', isUnlocked ? 'text-ink' : 'text-ink-body')}>
							{#if isUnlocked}
								<CircleCheck class="size-4 shrink-0 text-score-perfect" aria-hidden="true" />
							{/if}
							{achievement.title}
						</span>
						<span class="shrink-0 text-xs text-ink-muted tabular-nums">
							{achievement.progress}/{achievement.target} · +{achievement.xpBonus} XP
						</span>
					</div>
					<div class="h-1.5 w-full overflow-hidden rounded-full bg-accent-soft">
						<div
							data-reveal-bar
							class={cn('h-full rounded-full', isUnlocked ? 'bg-score-perfect' : 'bg-ink')}
							style:width="{percent}%"
						></div>
					</div>
				</div>
			{/each}
		</div>
	{/each}
</section>
