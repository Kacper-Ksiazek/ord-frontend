<script lang="ts">
	import { E2E_TEST_IDS } from '$home/testing/test-ids';
	import { Pill } from '$lib/components/data-display';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import { scrollReveal } from '$lib/attachments';
	import { GraduationCap } from 'lucide-svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { masteryLevelLabel } from './mastery-labels';
	import { MASTERY_LEVEL_BG, type MasteryLevel } from './mastery';
	import type { ProgressOverviewView } from './normalize-progress-overview';

	interface Props {
		mastery: ProgressOverviewView['mastery'];
	}

	let { mastery }: Props = $props();

	const levels = [0, 1, 2, 3, 4, 5] as const satisfies readonly MasteryLevel[];
	const total = $derived(mastery.distribution.reduce((sum, count) => sum + count, 0));
	const masteredPercent = $derived(
		total === 0 ? 0 : Math.round((mastery.masteredTotal / total) * 100)
	);
	const barLabel = $derived(
		`${m['features.home.landing-v2.progress.mastery_bar_label']()}: ${levels
			.map((level) => `${masteryLevelLabel(level)} ${mastery.distribution[level]}`)
			.join(', ')}`
	);
</script>

<!-- The page's one scroll-driven moment: the mastery strip grows in when it comes into view. -->
<Panel
	dataTestId={E2E_TEST_IDS.landingV2.progress.mastery}
	{@attach scrollReveal({ duration: 0.9 })}
>
	<SectionHeader
		icon={GraduationCap}
		level="h3"
		title={m['features.home.landing-v2.progress.mastery_title']()}
		subtitle={m['features.home.landing-v2.progress.mastery_summary']({
			total,
			percent: masteredPercent,
			week: mastery.masteredThisWeek
		})}
	>
		{#snippet action()}
			<Pill tone="highlight">
				{mastery.dueToday === 1
					? m['features.home.landing-v2.progress.review_due_one']({ count: mastery.dueToday })
					: m['features.home.landing-v2.progress.review_due']({ count: mastery.dueToday })}
			</Pill>
		{/snippet}
	</SectionHeader>

	<div
		class="h-3 w-full overflow-hidden rounded-full bg-line-subtle"
		role="img"
		aria-label={barLabel}
	>
		<!-- One strip grows as a whole, so the stacked segments stay joined while it animates. -->
		<div data-reveal-bar class="flex h-full w-full">
			{#each levels as level (level)}
				{#if mastery.distribution[level] > 0}
					<div
						class={MASTERY_LEVEL_BG[level]}
						style:width="{(mastery.distribution[level] / total) * 100}%"
						title="{masteryLevelLabel(level)}: {mastery.distribution[level]}"
					></div>
				{/if}
			{/each}
		</div>
	</div>

	<dl class="grid grid-cols-3 gap-x-4 gap-y-3 sm:grid-cols-6">
		{#each levels as level (level)}
			<div class="flex flex-col gap-0.5">
				<dt class="flex items-center gap-1.5 text-xs text-ink-muted">
					<span class="size-2 shrink-0 rounded-full {MASTERY_LEVEL_BG[level]}" aria-hidden="true"></span>
					{masteryLevelLabel(level)}
				</dt>
				<dd class="text-lg font-semibold text-ink tabular-nums">
					{mastery.distribution[level]}
				</dd>
			</div>
		{/each}
	</dl>
</Panel>
