<script lang="ts">
	import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
	import { page } from '$app/state';
	import { afterNavigate, goto, replaceState } from '$app/navigation';
	import {
		createConversationActivityOverviewQuery,
		createConversationsQuery
	} from '$conversations/api-client/queries';
	import { ConversationListFiltersState } from '$conversations/pages/list/state/conversation-list-state.svelte';
	import {
		buildConversationsListQueryString,
		parseConversationsListViewModeFromSearchParams
	} from '$conversations/pages/list/state/conversations-list-url-state';
	import type { ConversationsListViewMode } from '$conversations/types';
	import { StatusPanel } from '$lib/components/utils/status-panel';
	import { PageContentContainer } from '$lib/components/utils/page-content-container';
	import ContentCard from '$lib/components/utils/content-card.svelte';
	import { Breadcrumb } from '$lib/components/navigation/breadcrumb';
	import * as m from '$lib/paraglide/messages.js';
	import { Button } from '$lib/components/buttons/button';
	import { PageHeader, Panel } from '$lib/components/layout';
	import { Tabs, getTabId, getTabPanelId } from '$lib/components/navigation/tabs';
	import { LayoutList, MessageSquare, Plus, Sparkles } from 'lucide-svelte';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import { preserveModalQueryParam } from '$lib/utils/url/modal-query';
	import { buildListPageHistoryUrl } from '$lib/utils/url/list-page-history-url';
	import ConversationActivitySectionSkeleton from './components/conversation-activity/conversation-activity-section-skeleton.svelte';
	import ConversationList from './components/conversation-list/conversation-list.svelte';
	import ConversationListFiltersBar from './components/conversation-filters/conversation-list-filters-bar.svelte';
	import ConversationActivitySection from './components/conversation-activity/conversation-activity-section.svelte';

	const VIEW_TABS_ID_PREFIX = 'conversations-view';

	const filtersState = new ConversationListFiltersState(page.url.searchParams);

	let viewMode = $state<ConversationsListViewMode>(
		parseConversationsListViewModeFromSearchParams(page.url.searchParams)
	);

	const activityOverviewQuery = createConversationActivityOverviewQuery(
		() => viewMode === 'summary'
	);
	const conversationsQuery = createConversationsQuery(() => filtersState.queryPayload);

	const hideFilterBarClearButton = $derived(
		viewMode === 'list' &&
			!(conversationsQuery.isPending && !conversationsQuery.data) &&
			(conversationsQuery.data?.length ?? 0) === 0 &&
			filtersState.hasActiveFilters
	);

	const viewTabs = $derived([
		{ id: 'list', label: m['features.conversation.list.view.list'](), icon: LayoutList },
		{ id: 'summary', label: m['features.conversation.list.view.summary'](), icon: Sparkles }
	]);

	const headerDescription = $derived(
		viewMode === 'summary'
			? m['features.conversation.list.summary_description']()
			: m['features.conversation.list.subtitle']()
	);

	/** Filters are the source of truth. Hydrating from `page.url` on every change races
	 *  `replaceState` and wipes in-progress search/type. Only apply URL on back/forward. */
	afterNavigate((navigation) => {
		if (navigation.type !== 'popstate') {
			return;
		}

		filtersState.applyFromSearchParams(page.url.searchParams);
		viewMode = parseConversationsListViewModeFromSearchParams(page.url.searchParams);
	});

	$effect(() => {
		const filtersQuery = filtersState.toQueryString();
		const query = preserveModalQueryParam(
			buildConversationsListQueryString(filtersQuery, viewMode),
			window?.location.search ?? ''
		);
		const desiredSearch = query ? `?${query}` : '';

		// `replaceState` updates history but not `$app/state` `page.url` — compare the real location.
		if (window.location.search === desiredSearch) {
			return;
		}

		replaceState(buildListPageHistoryUrl(page.url.pathname, desiredSearch), {});
	});

	function handleViewModeChange(mode: ConversationsListViewMode) {
		viewMode = mode;
	}
</script>

<svelte:head>
	<title>{m['features.conversation.list.page_title']()}</title>
</svelte:head>

{#if conversationsQuery.isError}
	<Panel padding="none" gap="sm" as="div">
		<StatusPanel
			variant="error"
			header={m['features.conversation.list.load_error.header']()}
			description={getApiErrorMessage(
				conversationsQuery.error,
				m['features.conversation.list.load_error.description_fallback']()
			)}
			primaryButton={{
				label: m['features.conversation.list.load_error.try_again'](),
				onClick: () => conversationsQuery.refetch()
			}}
		/>
	</Panel>
{:else}
	<PageContentContainer>
		<ContentCard data-testid={E2E_TEST_IDS.conversations.page}>
			<div class="flex flex-col gap-6 pb-6">
				<Breadcrumb
					crumbs={[
						{ label: m['features.conversation.create.form.breadcrumb.home'](), href: '/' },
						{ label: m['features.conversation.create.form.breadcrumb.conversations']() }
					]}
				/>

				<PageHeader
					icon={MessageSquare}
					title={m['features.conversation.list.heading']()}
					subtitle={headerDescription}
					headingTestId={E2E_TEST_IDS.conversations.heading}
				>
					{#snippet actions()}
						<Tabs
							class="min-w-0"
							tabs={viewTabs}
							bind:activeTab={
								() => viewMode, (id) => handleViewModeChange(id as ConversationsListViewMode)
							}
							idPrefix={VIEW_TABS_ID_PREFIX}
							dataTestId={E2E_TEST_IDS.conversations.viewToggle}
							ariaLabel={m['features.conversation.list.view.aria_label']()}
						/>

						<Button
							dataTestId={E2E_TEST_IDS.conversations.newButton}
							class="shrink-0 gap-2"
							onClick={() => goto('/conversations/create')}
						>
							<Plus class="size-4 shrink-0" aria-hidden="true" />
							{m['features.conversation.list.new_conversation']()}
						</Button>
					{/snippet}
				</PageHeader>
			</div>

			<div
				role="tabpanel"
				id={getTabPanelId(VIEW_TABS_ID_PREFIX, viewMode)}
				aria-labelledby={getTabId(VIEW_TABS_ID_PREFIX, viewMode)}
			>
				{#if viewMode === 'summary'}
					{#if activityOverviewQuery.isPending}
						<ConversationActivitySectionSkeleton />
					{:else if activityOverviewQuery.isError}
						<Panel gap="sm" class="items-start" role="alert">
							<p class="text-sm text-danger">
								{getApiErrorMessage(
									activityOverviewQuery.error,
									m['features.conversation.list.activity.error_fallback']()
								)}
							</p>
							<Button type="OUTLINED" variant="PRIMARY" onClick={() => activityOverviewQuery.refetch()}>
								{m['features.conversation.list.activity.try_again']()}
							</Button>
						</Panel>
					{:else if activityOverviewQuery.data}
						<ConversationActivitySection activity={activityOverviewQuery.data} />
					{/if}
				{:else}
					<ConversationListFiltersBar {filtersState} hideClearButton={hideFilterBarClearButton} />

					<ConversationList {conversationsQuery} {filtersState} />
				{/if}
			</div>
		</ContentCard>
	</PageContentContainer>
{/if}
