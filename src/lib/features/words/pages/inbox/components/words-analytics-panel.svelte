<script lang="ts">
	import type { CreateQueryResult } from '@tanstack/svelte-query';
	import type { WordOverviewResponse } from '$words/types';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import { StatusPanel } from '$lib/components/utils/status-panel';
	import { Bookmark, BookOpen, ChartColumn } from 'lucide-svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { E2E_TEST_IDS } from '$words/testing/test-ids';

	interface Props {
		overviewQuery: CreateQueryResult<WordOverviewResponse, Error>;
		hasLearningLanguage: boolean;
	}

	let { overviewQuery, hasLearningLanguage }: Props = $props();

	const totalWords = $derived(overviewQuery.data?.total ?? 0);
	const bookmarkedCount = $derived(overviewQuery.data?.bookmarkedCount ?? 0);

	const metrics = $derived([
		{
			id: 'total',
			icon: BookOpen,
			label: m['features.words.inbox.analytics.total_words'](),
			value: totalWords,
			testId: E2E_TEST_IDS.inbox.analyticsTotalWords
		},
		{
			id: 'bookmarked',
			icon: Bookmark,
			label: m['features.words.inbox.analytics.bookmarked_words'](),
			value: bookmarkedCount,
			testId: E2E_TEST_IDS.inbox.analyticsBookmarkedWords
		}
	]);
</script>

<div class="min-h-0 flex-1 overflow-y-auto" data-testid={E2E_TEST_IDS.inbox.analyticsPanel}>
	{#if !hasLearningLanguage}
		<Panel padding="none" gap="sm" as="div">
			<StatusPanel
				variant="information"
				header={m['features.words.inbox.empty.header']()}
				description={m['features.words.capture-popover.save_no_language']()}
			/>
		</Panel>
	{:else if overviewQuery.isLoading}
		<Panel
			padding="none"
			gap="sm"
			class="grid grid-cols-1 divide-y divide-line-subtle sm:grid-cols-2 sm:divide-x sm:divide-y-0"
			aria-busy="true"
		>
			<div class="h-24 animate-pulse bg-line-subtle"></div>
			<div class="h-24 animate-pulse bg-line-subtle"></div>
		</Panel>
	{:else if overviewQuery.isError}
		<Panel padding="none" gap="sm" as="div">
			<StatusPanel
				variant="error"
				header={m['features.words.inbox.analytics.load_error.header']()}
				description={overviewQuery.error?.message ||
					m['features.words.inbox.analytics.load_error.description']()}
				primaryButton={{
					label: m['features.words.inbox.load_error.try_again'](),
					onClick: () => overviewQuery.refetch()
				}}
			/>
		</Panel>
	{:else}
		<Panel gap="sm" padding="lg" aria-labelledby="words-analytics-title">
			<SectionHeader
				icon={ChartColumn}
				level="h2"
				titleId="words-analytics-title"
				title={m['features.words.inbox.view.analytics']()}
			/>

			<dl
				class="grid grid-cols-1 divide-y divide-line-subtle border-t border-line-subtle sm:grid-cols-2 sm:divide-x sm:divide-y-0"
			>
				{#each metrics as metric (metric.id)}
					<div
						class="flex flex-col gap-1 py-4 sm:px-5 sm:first:pl-0 sm:last:pr-0"
						data-testid={metric.testId}
					>
						<dt
							class="flex items-center gap-1.5 text-xs font-medium tracking-wide text-ink-muted uppercase"
						>
							<metric.icon class="size-4 shrink-0" aria-hidden="true" />
							{metric.label}
						</dt>
						<dd class="heading-3 tabular-nums">{metric.value}</dd>
					</div>
				{/each}
			</dl>
		</Panel>
	{/if}
</div>
