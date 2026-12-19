<script lang="ts">
	import { TrendingUp } from 'lucide-svelte';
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
	<div class="flex items-start justify-between gap-3">
		<div class="flex min-w-0 items-start gap-2">
			<TrendingUp class="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden="true" />
			<div class="min-w-0">
				<h2 id="landing-v2-progress-title" class="text-base font-semibold tracking-tight text-ink">
					{m['features.home.landing-v2.progress.title']()}
				</h2>
				<p class="text-sm text-ink-muted tabular-nums">
					{m['features.home.landing-v2.progress.week']({ week: 48 })}
				</p>
			</div>
		</div>
		<span
			class="shrink-0 rounded-full border border-dashed border-line px-2.5 py-0.5 text-xs text-ink-muted"
		>
			{m['features.home.landing-v2.progress.demo_badge']()}
		</span>
	</div>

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
