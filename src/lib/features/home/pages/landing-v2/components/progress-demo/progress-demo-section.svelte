<script lang="ts">
	import { TrendingUp } from 'lucide-svelte';
	import { Pill } from '$lib/components/data-display';
	import { SectionHeader } from '$lib/components/layout';
	import ProgressDemoOverview from './progress-demo-overview.svelte';
	import ProgressDemoMastery from './progress-demo-mastery.svelte';
	import ProgressDemoDueWords from './progress-demo-due-words.svelte';
	import ProgressDemoAchievements from './progress-demo-achievements.svelte';
	import ProgressDemoActivityFeed from './progress-demo-activity-feed.svelte';
	import type { Snippet } from 'svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { demoAchievements, demoActivity, demoDueWords, demoOverview } from './progress-demo-data';

	interface Props {
		/** Rendered right below the overview tiles (e.g. the recent-words carousel). */
		afterOverview?: Snippet;
	}

	let { afterOverview }: Props = $props();
</script>

<!-- DEMO ONLY: static data illustrating the planned progress API (mastery + XP). -->
<section class="flex flex-col gap-4" aria-labelledby="landing-v2-progress-title">
	<SectionHeader
		icon={TrendingUp}
		title={m['features.home.landing-v2.progress.title']()}
		subtitle={m['features.home.landing-v2.progress.week']({ week: 48 })}
		titleId="landing-v2-progress-title"
	>
		{#snippet action()}
			<Pill class="border border-dashed border-line bg-transparent">
				{m['features.home.landing-v2.progress.demo_badge']()}
			</Pill>
		{/snippet}
	</SectionHeader>

	<ProgressDemoOverview overview={demoOverview} />

	{#if afterOverview}
		<div class="py-2">
			{@render afterOverview()}
		</div>
	{/if}

	<div class="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
		<div class="flex min-w-0 flex-col gap-4">
			<ProgressDemoDueWords words={demoDueWords} dueToday={demoOverview.mastery.dueToday} />
			<ProgressDemoMastery mastery={demoOverview.mastery} />
		</div>
		<div class="flex min-w-0 flex-col gap-4">
			<ProgressDemoAchievements achievements={demoAchievements} />
			<ProgressDemoActivityFeed events={demoActivity} />
		</div>
	</div>
</section>
