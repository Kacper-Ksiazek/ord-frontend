<script lang="ts">
	import { page as appPage } from '$app/state';
	import { afterNavigate, replaceState } from '$app/navigation';
	import { tick } from 'svelte';
	import {
		createWordsQuery,
		createWordsSearchQuery,
		createWordOverviewQuery
	} from '$words/api-client';
	import { authStore } from '$auth/stores';
	import { PageContentContainer } from '$lib/components/utils/page-content-container';
	import ContentCard from '$lib/components/utils/content-card.svelte';
	import { Breadcrumb } from '$lib/components/navigation/breadcrumb';
	import { Pill } from '$lib/components/data-display';
	import { PageHeader, Panel, SectionHeader } from '$lib/components/layout';
	import CapturedWordsList from './components/captured-words-list.svelte';
	import WordDetailPanel from './components/word-detail-panel.svelte';
	import WordListFiltersBar from './components/word-list-filters-bar.svelte';
	import WordsAnalyticsPanel from './components/words-analytics-panel.svelte';
	import { Tabs, getTabId, getTabPanelId } from '$lib/components/navigation/tabs';
	import { WordsListFiltersState } from './state/words-list-filters-state.svelte';
	import { buildWordsInboxQueryString, parseWordsInboxUrl } from './state/words-inbox-url-state';
	import { preserveModalQueryParam } from '$lib/utils/url/modal-query';
	import { buildListPageHistoryUrl } from '$lib/utils/url/list-page-history-url';
	import {
		createWordDetailContext,
		closeWordDetail,
		getWordDetailContext,
		openWordDetail
	} from './contexts/word-detail-context.svelte';
	import type { WordsInboxViewMode } from '$words/types';
	import * as m from '$lib/paraglide/messages.js';
	import { E2E_TEST_IDS } from '$words/testing/test-ids';
	import { BookOpen, ChartColumn, LayoutList, Sparkles } from 'lucide-svelte';
	import { cn } from '$lib/utils/cn';

	const LEARNING_PER_PAGE = 500;
	const VIEW_TABS_ID_PREFIX = 'words-inbox-view';

	const initialUrlState = parseWordsInboxUrl(appPage.url.searchParams);

	createWordDetailContext();
	const wordDetailContext = getWordDetailContext();
	const filtersState = new WordsListFiltersState(appPage.url.searchParams);

	let viewMode = $state<WordsInboxViewMode>(initialUrlState.viewMode);
	let listScrollContainer = $state<HTMLDivElement | undefined>();
	let previousFiltersKey = $state(filtersState.toQueryString());
	let canSyncUrl = $state(false);

	if (initialUrlState.wordId && initialUrlState.viewMode === 'list') {
		openWordDetail(wordDetailContext, initialUrlState.wordId);
	}

	const viewTabs = $derived([
		{ id: 'list', label: m['features.words.inbox.view.list'](), icon: LayoutList },
		{ id: 'analytics', label: m['features.words.inbox.view.analytics'](), icon: ChartColumn },
		{ id: 'recommend', label: m['features.words.inbox.view.recommend'](), icon: Sparkles }
	]);

	const headerDescription = $derived.by(() => {
		if (viewMode === 'analytics') {
			return m['features.words.inbox.header.analytics_description']();
		}

		if (viewMode === 'recommend') {
			return m['features.words.inbox.header.recommend_description']();
		}

		return m['features.words.inbox.header.description']();
	});

	const learningLanguage = $derived(authStore.user?.selectedLearningLanguage);
	const useSearchQuery = $derived(filtersState.hasActiveFilters);

	const wordsQuery = createWordsQuery(() => {
		if (!learningLanguage || useSearchQuery) {
			return null;
		}

		return {
			language: learningLanguage,
			page: 0,
			perPage: LEARNING_PER_PAGE
		};
	});

	const wordsSearchQuery = createWordsSearchQuery(() => {
		if (!learningLanguage || !useSearchQuery) {
			return null;
		}

		return filtersState.buildSearchPayload({
			language: learningLanguage,
			learningPerPage: LEARNING_PER_PAGE
		});
	});

	const activeWordsQuery = $derived(useSearchQuery ? wordsSearchQuery : wordsQuery);

	const wordOverviewQuery = createWordOverviewQuery(() =>
		learningLanguage ? { language: learningLanguage } : null
	);

	const bookmarkedCount = $derived(wordOverviewQuery.data?.bookmarkedCount ?? 0);

	afterNavigate((navigation) => {
		canSyncUrl = true;

		if (navigation.type !== 'popstate') {
			return;
		}

		applyInboxStateFromUrl(appPage.url.searchParams);
	});

	function applyInboxStateFromUrl(searchParams: Parameters<typeof parseWordsInboxUrl>[0]) {
		const parsed = parseWordsInboxUrl(searchParams);

		viewMode = parsed.viewMode;
		filtersState.applyFromSearchParams(searchParams);

		if (parsed.viewMode === 'analytics' || parsed.viewMode === 'recommend') {
			closeWordDetail(wordDetailContext);

			return;
		}

		if (parsed.wordId) {
			if (!wordDetailContext.isOpened || wordDetailContext.selectedWordId !== parsed.wordId) {
				openWordDetail(wordDetailContext, parsed.wordId);
			}

			return;
		}

		if (wordDetailContext.isOpened) {
			closeWordDetail(wordDetailContext);
		}
	}

	function buildDesiredSearch(): string {
		const query = preserveModalQueryParam(
			buildWordsInboxQueryString({
				filters: filtersState.filters,
				viewMode,
				wordId:
					viewMode === 'list' && wordDetailContext.isOpened ? wordDetailContext.selectedWordId : null
			}),
			window.location.search
		);

		return query ? `?${query}` : '';
	}

	function handleViewModeChange(mode: WordsInboxViewMode) {
		viewMode = mode;
		listScrollContainer?.scrollTo({ top: 0 });

		if (mode === 'analytics' || mode === 'recommend') {
			closeWordDetail(wordDetailContext);
		}
	}

	let focusedWordId: string | null = null;
	let wasDetailOpen = false;

	/**
	 * Closing the detail (X, Escape, popstate, view switch) must not strand keyboard focus: when it
	 * sat inside the panel (or was lost because the panel became inert), return it to the row of the
	 * word that was open. Rows stay focused on desktop, so nothing is stolen there.
	 */
	$effect(() => {
		const isOpened = wordDetailContext.isOpened;
		const selectedId = wordDetailContext.selectedWordId;

		if (isOpened) {
			focusedWordId = selectedId;
			wasDetailOpen = true;

			return;
		}

		if (!wasDetailOpen) {
			return;
		}

		wasDetailOpen = false;
		const rowId = focusedWordId;

		void tick().then(() => {
			const panel = document.querySelector(`[data-testid="${E2E_TEST_IDS.inbox.detailPanel}"]`);
			const active = document.activeElement;
			const focusIsLost = !active || active === document.body || panel?.contains(active);

			if (!rowId || !focusIsLost) {
				return;
			}

			document
				.querySelector<HTMLElement>(`[data-testid="${E2E_TEST_IDS.inbox.row(rowId)}"] [role="button"]`)
				?.focus();
		});
	});

	$effect(() => {
		if (!canSyncUrl) {
			return;
		}

		const desiredSearch = buildDesiredSearch();

		if (window.location.search === desiredSearch) {
			return;
		}

		replaceState(buildListPageHistoryUrl(appPage.url.pathname, desiredSearch), {});
	});

	$effect(() => {
		const nextFiltersKey = filtersState.toQueryString();

		if (nextFiltersKey !== previousFiltersKey) {
			listScrollContainer?.scrollTo({ top: 0 });
		}

		previousFiltersKey = nextFiltersKey;
	});
</script>

<svelte:head>
	<title>{m['features.words.inbox.header.title']()}</title>
</svelte:head>

<PageContentContainer class="min-h-0" contentClass="flex min-h-0 flex-1 flex-col">
	<ContentCard class="flex min-h-0 flex-1 flex-col" data-testid={E2E_TEST_IDS.inbox.page}>
		<div class="flex shrink-0 flex-col gap-6 pb-6">
			<Breadcrumb
				crumbs={[
					{ label: m['features.conversation.create.form.breadcrumb.home'](), href: '/' },
					{ label: m['features.words.inbox.breadcrumb.words']() }
				]}
			/>

			<PageHeader
				icon={BookOpen}
				title={m['features.words.inbox.header.title']()}
				subtitle={headerDescription}
				headingTestId={E2E_TEST_IDS.inbox.heading}
			>
				{#snippet actions()}
					{#if learningLanguage}
						<Tabs
							class="min-w-0 w-full sm:w-auto"
							tabs={viewTabs}
							bind:activeTab={() => viewMode, (id) => handleViewModeChange(id as WordsInboxViewMode)}
							idPrefix={VIEW_TABS_ID_PREFIX}
							dataTestId={E2E_TEST_IDS.inbox.viewToggle}
							ariaLabel={m['features.words.inbox.view.aria_label']()}
							iconsOnlyOnNarrow
						/>
					{/if}
				{/snippet}
			</PageHeader>
		</div>

		<div
			role={learningLanguage ? 'tabpanel' : undefined}
			id={learningLanguage ? getTabPanelId(VIEW_TABS_ID_PREFIX, viewMode) : undefined}
			aria-labelledby={learningLanguage ? getTabId(VIEW_TABS_ID_PREFIX, viewMode) : undefined}
			class="flex min-h-0 flex-1 flex-col"
		>
			{#if viewMode === 'analytics'}
				<WordsAnalyticsPanel
					overviewQuery={wordOverviewQuery}
					hasLearningLanguage={learningLanguage !== undefined}
				/>
			{:else if viewMode === 'recommend'}
				<Panel
					gap="sm"
					padding="lg"
					class="shrink-0 border-dashed bg-transparent"
					aria-labelledby="words-recommend-title"
				>
					<SectionHeader
						icon={Sparkles}
						level="h2"
						titleId="words-recommend-title"
						title={m['features.words.inbox.header.recommend_new']()}
					>
						{#snippet action()}
							<Pill>{m['features.words.inbox.recommend.coming_soon']()}</Pill>
						{/snippet}
					</SectionHeader>

					<p class="text-sm leading-relaxed text-ink-muted">
						{m['features.words.inbox.recommend.placeholder']()}
					</p>
				</Panel>
			{:else}
				<div class="flex min-h-0 flex-1 gap-6 overflow-hidden">
					<!-- Below lg the open detail replaces the list instead of squeezing next to it. -->
					<div
						class={cn(
							'flex min-h-0 flex-col overflow-hidden transition-[width] duration-300 ease-in-out',
							wordDetailContext.isOpened ? 'hidden w-full shrink-0 lg:flex lg:w-90' : 'w-full'
						)}
					>
						{#if learningLanguage}
							<div class="shrink-0">
								<WordListFiltersBar
									{filtersState}
									isSplitView={wordDetailContext.isOpened}
									{bookmarkedCount}
								/>
							</div>
						{/if}

						<div bind:this={listScrollContainer} class="min-h-0 flex-1 overflow-y-auto">
							<CapturedWordsList
								wordsQuery={activeWordsQuery}
								hasActiveFilters={filtersState.hasActiveFilters}
								bookmarkedOnlyFilter={filtersState.filters.bookmarkedOnly}
								hasLearningLanguage={learningLanguage !== undefined}
							/>
						</div>
					</div>

					<div
						class={cn(
							'flex min-h-0 min-w-0 flex-col overflow-hidden transition-[flex-grow,width] duration-300 ease-in-out',
							wordDetailContext.isOpened ? 'flex-1' : 'pointer-events-none w-0 flex-none'
						)}
					>
						<div
							class={cn(
								'h-full w-full transition-transform duration-300 ease-in-out',
								wordDetailContext.isOpened ? 'translate-x-0' : 'translate-x-full'
							)}
						>
							<WordDetailPanel bookmarkedOnlyFilter={filtersState.filters.bookmarkedOnly} />
						</div>
					</div>
				</div>
			{/if}
		</div>
	</ContentCard>
</PageContentContainer>
