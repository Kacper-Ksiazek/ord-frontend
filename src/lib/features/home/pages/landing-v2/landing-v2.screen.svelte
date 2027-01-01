<script lang="ts">
	import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
	import { goto } from '$app/navigation';
	import { authStore } from '$auth/stores';
	import { createWordsQuery } from '$words';
	import { E2E_TEST_IDS } from '$home/testing/test-ids';
	import { PageContentContainer } from '$lib/components/utils/page-content-container';
	import ContentCard from '$lib/components/utils/content-card.svelte';
	import { StatusPanel } from '$lib/components/utils/status-panel';
	import * as m from '$lib/paraglide/messages.js';
	import LandingV2RecentWords from './components/landing-v2-recent-words.svelte';
	import LandingV2QuickActions from './components/landing-v2-quick-actions.svelte';
	import LandingV2Welcome from './components/landing-v2-welcome.svelte';
	import ProgressSection from './components/progress/progress-section.svelte';

	/** The words list is ordered newest first, so the first page holds the latest words. */
	const RECENT_WORDS_COUNT = 6;

	const language = $derived(authStore.user?.selectedLearningLanguage ?? 'ENGLISH');
	const wordsQuery = createWordsQuery(() => ({ language, page: 0, perPage: RECENT_WORDS_COUNT }));
	const recentWords = $derived(wordsQuery.data?.data ?? []);
	const wordsTotal = $derived(wordsQuery.data?.pagination?.totalResults ?? null);

	function explainPhrase(phrase: string) {
		goto(`/explain?phrase=${encodeURIComponent(phrase)}`);
	}
</script>

<svelte:head>
	<title>{m['features.home.landing-v2.page_title']()}</title>
</svelte:head>

<PageContentContainer class="max-w-[1440px]">
	<ContentCard data-testid={E2E_TEST_IDS.landingV2.page}>
		<div class="flex flex-col gap-5 md:gap-6">
			<LandingV2Welcome
				name={authStore.user?.name}
				isFirstVisit={!wordsQuery.isPending && wordsTotal === 0}
			>
				<LandingV2QuickActions {wordsTotal} />
			</LandingV2Welcome>

			<ProgressSection>
				{#snippet afterOverview()}
					{#if wordsQuery.isError}
						<StatusPanel
							variant="error"
							header={m['features.home.landing-v2.load_error.header']()}
							description={getApiErrorMessage(
								wordsQuery.error,
								m['features.home.landing-v2.load_error.description_fallback']()
							)}
							primaryButton={{
								label: m['features.home.landing-v2.load_error.try_again'](),
								onClick: () => wordsQuery.refetch()
							}}
						/>
					{:else}
						<LandingV2RecentWords
							words={recentWords}
							{language}
							isPending={wordsQuery.isPending && !wordsQuery.data}
							onExplain={explainPhrase}
						/>
					{/if}
				{/snippet}
			</ProgressSection>
		</div>
	</ContentCard>
</PageContentContainer>
