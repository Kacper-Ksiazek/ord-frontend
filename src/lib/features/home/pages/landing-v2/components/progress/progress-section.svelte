<script lang="ts">
	import { TrendingUp } from 'lucide-svelte';
	import type { Snippet } from 'svelte';
	import { createProgressEventsQuery, createProgressOverviewQuery } from '$home/api-client';
	import { StatusPanel } from '$lib/components/utils/status-panel';
	import Skeleton from '$lib/components/utils/skeleton.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import ProgressOverview from './progress-overview.svelte';
	import ProgressMastery from './progress-mastery.svelte';
	import ProgressAchievements from './progress-achievements.svelte';
	import ProgressActivityFeed from './progress-activity-feed.svelte';
	import { normalizeProgressOverview } from './normalize-progress-overview';

	/** Feed items shown on the landing page; the full feed is paginated by the API. */
	const ACTIVITY_FEED_COUNT = 6;

	interface Props {
		/** Selected learning language — progress is scoped to it, so it keys the queries. */
		language: string;
		/** Rendered right below the overview tiles (e.g. the recent-words carousel). */
		afterOverview?: Snippet;
	}

	let { language, afterOverview }: Props = $props();

	const overviewQuery = createProgressOverviewQuery(() => language);
	const eventsQuery = createProgressEventsQuery(
		() => language,
		() => ({ page: 0, perPage: ACTIVITY_FEED_COUNT })
	);

	const overview = $derived(
		overviewQuery.data ? normalizeProgressOverview(overviewQuery.data) : null
	);
	const events = $derived(eventsQuery.data?.data ?? []);
</script>

<section class="flex flex-col gap-4" aria-labelledby="landing-v2-progress-title">
	<div class="flex min-w-0 items-start gap-2">
		<TrendingUp class="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden="true" />
		<h2 id="landing-v2-progress-title" class="text-base font-semibold tracking-tight text-ink">
			{m['features.home.landing-v2.progress.title']()}
		</h2>
	</div>

	{#if overviewQuery.isError}
		<StatusPanel
			variant="error"
			header={m['features.home.landing-v2.progress.load_error']()}
			description={overviewQuery.error?.message}
			primaryButton={{
				label: m['features.home.landing-v2.progress.retry'](),
				onClick: () => overviewQuery.refetch()
			}}
		/>
	{:else if overview}
		<ProgressOverview {overview} />
	{:else}
		<Skeleton class="h-32 w-full rounded-card" />
	{/if}

	{#if afterOverview}
		<div class="py-2">
			{@render afterOverview()}
		</div>
	{/if}

	{#if overview}
		<div class="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
			<div class="flex min-w-0 flex-col gap-4">
				<ProgressMastery mastery={overview.mastery} />
			</div>
			<div class="flex min-w-0 flex-col gap-4">
				<ProgressAchievements achievements={overview.achievements} />
				<ProgressActivityFeed
					{events}
					isError={eventsQuery.isError}
					onRetry={() => eventsQuery.refetch()}
				/>
			</div>
		</div>
	{/if}
</section>
