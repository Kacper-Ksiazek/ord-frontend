<script lang="ts">
	import { onMount } from 'svelte';
	import { useQueryClient } from '@tanstack/svelte-query';
	import { fade } from 'svelte/transition';
	import { ArrowLeft, History } from 'lucide-svelte';
	import { goto, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import { authStore } from '$auth/stores';
	import { Button } from '$lib/components/buttons/button';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { AmbientBackground } from '$lib/components/utils/ambient-background';
	import { PageContentContainer } from '$lib/components/utils/page-content-container';
	import ContentCard from '$lib/components/utils/content-card.svelte';
	import { StatusPanel } from '$lib/components/utils/status-panel';
	import * as m from '$lib/paraglide/messages.js';
	import { ExplainPhraseInline } from '$aiExplainer/shared/components/explain-phrase-inline';
	import { httpGetExplanation } from '$aiExplainer/api-client/api/http-get-explanation';
	import { explanationKeys } from '$aiExplainer/api-client/keys';
	import {
		explainRoute,
		isValidExplanationId,
		parseExplainPathSegment,
		parseExplainRouteId
	} from '$aiExplainer/shared/utils/explain-route';
	import { createExplanationsQuery } from '$aiExplainer/api-client/queries/use-explanations-query';
	import { isExplanationNotFoundError } from '$aiExplainer/shared/utils/explain-detail-error';
	import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
	import { E2E_TEST_IDS } from '$aiExplainer/testing/test-ids';

	const explanationsQuery = createExplanationsQuery();

	/** Saved explanations are shown for the learning language that is currently selected. */
	const language = $derived(authStore.user?.selectedLearningLanguage ?? 'ENGLISH');
	const hasHistory = $derived(
		(explanationsQuery.data ?? []).some((item) => item.language === language)
	);

	const queryClient = useQueryClient();

	let showingAnswer = $state(false);
	let activeExplanationId = $state<string | null>(null);
	/** Id whose URL is being pushed; `page.url` follows asynchronously, so a reset must not fire in between. */
	let pushedId = $state<string | null>(null);
	/** Id of an explanation started in this session; detail fetch is owned by the inline stream until it finishes or fails. */
	let sessionExplanationId = $state<string | null>(null);
	let explainLoadNotFound = $state(false);
	let explainDetailLoadFailed = $state(false);
	let detailLoadError = $state<unknown>(null);
	let detailLoadAttempt = $state(0);

	let explainBlock = $state<ReturnType<typeof ExplainPhraseInline> | null>(null);

	/**
	 * The address bar path. Shallow routing (a new explanation getting its URL) and browser back/forward through
	 * those entries do not reliably update `page.url`, so it is also synced from `location` directly.
	 */
	let pathname = $derived(page.url.pathname);

	const pathSegmentId = $derived(parseExplainPathSegment(pathname));
	const isExplainIdRoute = $derived(page.route.id?.endsWith('/explain/[id]') ?? false);
	const invalidExplainId = $derived(
		isExplainIdRoute && pathSegmentId !== null && !isValidExplanationId(pathSegmentId)
	);
	/** `/explain/<id>`: every explanation has its own URL. */
	const routeId = $derived(parseExplainRouteId(pathname));
	/** The URL names a saved explanation that is not on screen yet. */
	const isOpening = $derived(routeId !== null && routeId !== activeExplanationId);
	const showNotFound = $derived(invalidExplainId || explainLoadNotFound);
	const showDetailLoadError = $derived(explainDetailLoadFailed && routeId !== null);
	const showExplainChrome = $derived(
		showingAnswer || routeId !== null || showNotFound || showDetailLoadError
	);

	/** `/explain?phrase=…` (e.g. from a word card) runs the explanation right away. */
	onMount(() => {
		const syncPathname = () => {
			pathname = window.location.pathname;
		};

		window.addEventListener('popstate', syncPathname);

		const phrase = page.url.searchParams.get('phrase')?.trim();

		if (phrase) {
			explainBlock?.explainPhrase(phrase);
		}

		return () => window.removeEventListener('popstate', syncPathname);
	});

	/** Opening `/explain/<id>` (from the history, a reload or a shared link) loads and shows that explanation. */
	$effect(() => {
		const id = routeId;
		const loadAttempt = detailLoadAttempt;

		if (!id || id === activeExplanationId || id === sessionExplanationId || !explainBlock) {
			return;
		}

		let cancelled = false;
		explainLoadNotFound = false;
		explainDetailLoadFailed = false;
		detailLoadError = null;

		queryClient
			.fetchQuery({
				queryKey: [...explanationKeys.detail(id), loadAttempt],
				queryFn: () => httpGetExplanation(id)
			})
			.then((saved) => {
				if (!cancelled) {
					explainLoadNotFound = false;
					explainDetailLoadFailed = false;
					detailLoadError = null;
					explainBlock?.restoreExplanation(saved);
				}
			})
			.catch((error: unknown) => {
				if (!cancelled) {
					if (isExplanationNotFoundError(error)) {
						explainLoadNotFound = true;
						explainDetailLoadFailed = false;
						detailLoadError = null;
					} else {
						explainLoadNotFound = false;
						explainDetailLoadFailed = true;
						detailLoadError = error;
					}
				}
			});

		return () => {
			cancelled = true;
		};
	});

	$effect(() => {
		if (routeId !== null) {
			return;
		}

		explainLoadNotFound = false;
		explainDetailLoadFailed = false;
		detailLoadError = null;
		sessionExplanationId = null;
	});

	$effect(() => {
		if (!invalidExplainId) {
			return;
		}

		explainLoadNotFound = false;
		explainBlock?.reset();
	});

	$effect(() => {
		if (pushedId && routeId === pushedId) {
			pushedId = null;
		}
	});

	/** Back on `/explain` (arrow or browser back) while an answer is still shown returns to the empty composer. */
	$effect(() => {
		if (!routeId && showingAnswer && !pushedId) {
			explainBlock?.reset();
		}
	});

	/** Leaves the explanation: back to the empty composer at `/explain`. */
	function backToComposer() {
		explainBlock?.reset();
		sessionExplanationId = null;
		explainLoadNotFound = false;
		explainDetailLoadFailed = false;
		detailLoadError = null;

		if (page.route.id?.endsWith('/[id]')) {
			void goto('/explain');
		} else {
			// The URL was given to this explanation by shallow routing, so the page itself stays mounted.
			void replaceState('/explain', {}).then(() => {
				pathname = window.location.pathname;
			});
		}
	}

	/** A newly requested explanation gets its own URL without reloading the page or interrupting the stream. */
	function giveExplanationItsOwnUrl(id: string) {
		sessionExplanationId = id;
		pushedId = id;
		void goto(explainRoute(id), { shallow: true }).then(() => {
			pathname = window.location.pathname;
		});
	}

	function handleExplanationFailed() {
		sessionExplanationId = null;
		explainLoadNotFound = false;
		explainDetailLoadFailed = false;
		detailLoadError = null;
		pushedId = null;

		if (routeId !== null) {
			void replaceState('/explain', {}).then(() => {
				pathname = window.location.pathname;
			});
		}
	}

	function retryDetailLoad() {
		explainDetailLoadFailed = false;
		explainLoadNotFound = false;
		detailLoadError = null;
		detailLoadAttempt += 1;
	}
</script>

<svelte:head>
	<title>{m['features.ai-explainer.explain-popover.title']()}</title>
</svelte:head>

<div class="relative">
	<!-- Viewport-sized backdrop pinned while the page scrolls; the negative margin keeps it out of the layout.
		It is dropped (not just hidden) while an answer is shown, so its animations stop running. -->
	{#if !showingAnswer && !routeId && !showNotFound && !showDetailLoadError}
		<div
			class="pointer-events-none sticky top-0 z-0 -mb-[100dvh] h-dvh overflow-hidden"
			aria-hidden="true"
			in:fade={{ duration: 400 }}
			out:fade={{ duration: 300 }}
		>
			<AmbientBackground contained />
		</div>
	{/if}

	{#if showExplainChrome}
		<header
			class="sticky top-14 z-20 border-b md:top-0 border-line-subtle bg-canvas/85 backdrop-blur-sm"
			in:fade={{ duration: 250, delay: 150 }}
			out:fade={{ duration: 150 }}
		>
			<div class="mx-auto flex h-14 w-full max-w-[1200px] items-center gap-2 px-4 md:px-12">
				<IconButton
					icon={ArrowLeft}
					type="OUTLINED"
					variant="TEXT"
					class="border-none"
					iconClass="size-5"
					ariaLabel={m['features.ai-explainer.explain-popover.back']()}
					tooltip={m['features.ai-explainer.explain-popover.back']()}
					dataTestId={E2E_TEST_IDS.explainPage.back}
					onClick={backToComposer}
				/>
				<span class="text-sm font-medium text-ink-muted">
					{m['features.ai-explainer.explain-popover.title']()}
				</span>
			</div>
		</header>
	{/if}

	<PageContentContainer class="relative z-10">
		{#if showNotFound}
			<ContentCard data-testid={E2E_TEST_IDS.explainPage.notFound}>
				<StatusPanel
					variant="error"
					code={404}
					header={m['features.ai-explainer.explain-popover.detail_not_found_header']()}
					description={m['features.ai-explainer.explain-popover.detail_not_found_description']()}
					primaryButton={{
						label: m['features.ai-explainer.explain-popover.detail_not_found_primary'](),
						onClick: () => goto('/explain')
					}}
					secondaryButton={{
						label: m['features.ai-explainer.explain-popover.detail_not_found_secondary'](),
						onClick: () => goto('/explain/history')
					}}
				/>
			</ContentCard>
		{:else if showDetailLoadError}
			<ContentCard data-testid={E2E_TEST_IDS.explainPage.detailLoadError}>
				<StatusPanel
					variant="error"
					header={m['features.ai-explainer.explain-popover.history_load_error']()}
					description={getApiErrorMessage(
						detailLoadError,
						m['components.utils.errors.try_again_later']()
					)}
					primaryButton={{
						label: m['features.ai-explainer.explain-popover.history_try_again'](),
						onClick: retryDetailLoad
					}}
					secondaryButton={{
						label: m['features.ai-explainer.explain-popover.detail_not_found_primary'](),
						onClick: () => goto('/explain')
					}}
				/>
			</ContentCard>
		{:else}
			<ContentCard data-testid={E2E_TEST_IDS.explainPage.root}>
				<ExplainPhraseInline
					bind:this={explainBlock}
					bind:showingAnswer
					bind:activeExplanationId
					loading={isOpening}
					onExplanationStarted={giveExplanationItsOwnUrl}
					onExplanationFailed={handleExplanationFailed}
					greetingTag="h1"
				>
					{#snippet actions()}
						{#if explanationsQuery.isError}
							<div data-testid={E2E_TEST_IDS.explainPage.composerHistoryError}>
								<StatusPanel
									variant="error"
									header={m['features.ai-explainer.explain-popover.history_load_error']()}
									description={getApiErrorMessage(
										explanationsQuery.error,
										m['components.utils.errors.try_again_later']()
									)}
									primaryButton={{
										label: m['features.ai-explainer.explain-popover.history_try_again'](),
										onClick: () => explanationsQuery.refetch()
									}}
								/>
							</div>
						{:else if hasHistory}
							<div class="flex justify-center">
								<Button
									href="/explain/history"
									type="OUTLINED"
									variant="TEXT"
									class="gap-2"
									dataTestId={E2E_TEST_IDS.explainPage.historyLink}
								>
									<History class="size-4 shrink-0" aria-hidden="true" />
									{m['features.ai-explainer.explain-popover.history_link']()}
								</Button>
							</div>
						{/if}
					{/snippet}
				</ExplainPhraseInline>
			</ContentCard>
		{/if}
	</PageContentContainer>
</div>
