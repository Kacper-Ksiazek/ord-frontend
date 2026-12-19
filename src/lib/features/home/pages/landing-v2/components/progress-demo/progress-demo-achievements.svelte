<script lang="ts">
	import { CircleCheck, Trophy } from 'lucide-svelte';
	import { ProgressBar } from '$lib/components/data-display';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';
	import type { DemoAchievement, DemoAchievementPeriod } from './progress-demo-data';

	interface Props {
		achievements: DemoAchievement[];
	}

	let { achievements }: Props = $props();

	const PERIOD_LABELS: Record<DemoAchievementPeriod, () => string> = {
		DAY: m['features.home.landing-v2.progress.goals_today'],
		WEEK: m['features.home.landing-v2.progress.goals_this_week']
	};
	const periods: DemoAchievementPeriod[] = ['DAY', 'WEEK'];
</script>

<Panel>
	<SectionHeader
		icon={Trophy}
		level="h3"
		title={m['features.home.landing-v2.progress.goals_title']()}
	/>

	{#each periods as period (period)}
		<div class="flex flex-col gap-3">
			<h4 class="text-xs font-medium tracking-wide text-ink-muted uppercase">
				{PERIOD_LABELS[period]()}
			</h4>
			{#each achievements.filter((achievement) => achievement.period === period) as achievement (achievement.code)}
				{@const isUnlocked = achievement.unlockedAt !== null}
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
					<ProgressBar
						size="sm"
						label={achievement.title}
						value={achievement.progress}
						max={achievement.target}
						tone={isUnlocked ? 'score-perfect' : 'ink'}
					/>
				</div>
			{/each}
		</div>
	{/each}
</Panel>
