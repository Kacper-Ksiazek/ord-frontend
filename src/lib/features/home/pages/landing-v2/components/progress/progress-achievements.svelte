<script lang="ts">
	import { E2E_TEST_IDS } from '$home/testing/test-ids';
	import { CircleCheck, Trophy } from 'lucide-svelte';
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';
	import { achievementTitle } from './describe-activity-event';
	import type { AchievementView } from './normalize-progress-overview';

	interface Props {
		achievements: AchievementView[];
	}

	let { achievements }: Props = $props();

	const PERIOD_LABELS: Record<AchievementView['period'], () => string> = {
		DAY: m['features.home.landing-v2.progress.goals_today'],
		WEEK: m['features.home.landing-v2.progress.goals_this_week']
	};
	const periods: AchievementView['period'][] = ['DAY', 'WEEK'];
</script>

<section
	class="flex flex-col gap-4 rounded-card border border-line bg-surface p-5"
	data-testid={E2E_TEST_IDS.landingV2.progress.goals}
>
	<header class="flex items-center gap-2">
		<Trophy class="size-5 shrink-0 text-ink-muted" aria-hidden="true" />
		<h3 class="text-base font-semibold tracking-tight text-ink">
			{m['features.home.landing-v2.progress.goals_title']()}
		</h3>
	</header>

	{#each periods as period (period)}
		<div class="flex flex-col gap-3">
			<h4 class="text-xs font-medium tracking-wide text-ink-muted uppercase">
				{PERIOD_LABELS[period]()}
			</h4>
			{#each achievements.filter((achievement) => achievement.period === period) as achievement (achievement.code)}
				{@const isUnlocked = achievement.unlockedAt !== null}
				{@const title = achievementTitle(achievement.code)}
				{@const percent = Math.min(100, (achievement.progress / achievement.target) * 100)}
				<div class="flex flex-col gap-1.5">
					<div class="flex items-center justify-between gap-2 text-sm">
						<span class={cn('flex items-center gap-1.5', isUnlocked ? 'text-ink' : 'text-ink-body')}>
							{#if isUnlocked}
								<CircleCheck class="size-4 shrink-0 text-score-perfect" aria-hidden="true" />
							{/if}
							{title}
						</span>
						<span class="shrink-0 text-xs text-ink-muted tabular-nums">
							{achievement.progress}/{achievement.target} · +{achievement.xpBonus} XP
						</span>
					</div>
					<div
						class="h-1.5 w-full overflow-hidden rounded-full bg-accent-soft"
						role="progressbar"
						aria-label={title}
						aria-valuemin={0}
						aria-valuemax={achievement.target}
						aria-valuenow={achievement.progress}
					>
						<div
							class={cn('h-full rounded-full', isUnlocked ? 'bg-score-perfect' : 'bg-ink')}
							style:width="{percent}%"
						></div>
					</div>
				</div>
			{/each}
		</div>
	{/each}
</section>
