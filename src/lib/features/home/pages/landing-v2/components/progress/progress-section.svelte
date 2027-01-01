<script lang="ts">
	import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
	import { E2E_TEST_IDS } from '$home/testing/test-ids';
	import { TrendingUp } from 'lucide-svelte';
	import type { Snippet } from 'svelte';
	import { createProgressEventsQuery, createProgressOverviewQuery } from '$home/api-client';
	import { SectionHeader } from '$lib/components/layout';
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
		/** Rendered right below the overview tiles (e.g. the recent-words carousel). */
		afterOverview?: Snippet;
	}

	let { afterOverview }: Props = $props();

	const overviewQuery = createProgressOverviewQuery();
	const eventsQuery = createProgressEventsQuery(() => ({ page: 0, perPage: ACTIVITY_FEED_COUNT }));

	const overview = $derived(
		overviewQuery.data ? normalizeProgressOverview(overviewQuery.data) : null
	);
	const events = $derived(eventsQuery.data?.data ?? []);
</script>

<section
	class="flex flex-col gap-4"
	aria-labelledby="landing-v2-progress-title"
	data-testid={E2E_TEST_IDS.landingV2.progress.section}
>
	<SectionHeader
		icon={TrendingUp}
		title={m['features.home.landing-v2.progress.title']()}
		titleId="landing-v2-progress-title"
	/>

	{#if overviewQuery.isError}
		<div data-testid={E2E_TEST_IDS.landingV2.progress.overviewError}>
			<StatusPanel
				variant="error"
				header={m['features.home.landing-v2.progress.load_error']()}
				description={getApiErrorMessage(
					overviewQuery.error,
					m['components.utils.errors.try_again_later']()
				)}
				primaryButton={{
					label: m['features.home.landing-v2.progress.retry'](),
					onClick: () => overviewQuery.refetch()
				}}
			/>
		</div>
	{:else if overviewQuery.isPending && !overview}
		<Skeleton class="h-32 w-full rounded-card" />
	{:else if overview}
		<ProgressOverview {overview} />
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
