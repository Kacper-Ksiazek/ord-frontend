<script lang="ts">
	import { createWordQuery } from '$words/api-client';
	import {
		createGenerateWordManualMutation,
		createToggleWordBookmarkMutation,
		createWordDetailsMutation
	} from '$words/api-client/mutations';
	import { getWordBookmarked } from '$words/api-client/utils/normalize-word-list-item';
	import { AiActionButton } from '$lib/components/buttons/ai-action-button';
	import { Button } from '$lib/components/buttons/button';
	import { Badge } from '$lib/components/utils/badge';
	import { Pill } from '$lib/components/data-display';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import Skeleton from '$lib/components/utils/skeleton.svelte';
	import { PlayTextAudio } from '$lib/components/utils/play-text-audio';
	import { StatusPanel } from '$lib/components/utils/status-panel';
	import { parseEmphasisText, stripEmphasisMarkers } from '$lib/utils/text/parse-emphasis-text';
	import { capitalizeFirstLetter } from '$lib/utils/text/capitalize-first-letter';
	import { cn } from '$lib/utils/cn';
	import { getWordTypeBadgeColor, getWordTypeLabel } from '$words/shared/constants';
	import BankGroupColorDot from '$words/shared/components/bank-group-color-dot.svelte';
	import WordExtraMarkBadge from '$words/shared/components/word-extra-mark-badge.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import {
		ArrowRight,
		BookOpen,
		CornerDownRight,
		Equal,
		EqualNot,
		Link2,
		ListChecks,
		MessageSquareQuote,
		PenLine,
		TriangleAlert,
		X
	} from 'lucide-svelte';
	import { closeWordDetail, getWordDetailContext } from '../contexts/word-detail-context.svelte';
	import WordDetailManualForm from './word-detail-manual-form.svelte';
	import WordBookmarkButton from './word-bookmark-button.svelte';
	import WordDetailPanelSkeleton from './word-detail-panel-skeleton.svelte';
	import WordDetailPanelAiSkeleton from './word-detail-panel-ai-skeleton.svelte';
	import WordDetailPanelDetailsPendingSkeleton from './word-detail-panel-details-pending-skeleton.svelte';
	import WordDeleteButton from './word-delete-button.svelte';
	import { E2E_TEST_IDS } from '$words/testing/test-ids';
	import { toast } from '$lib/components/utils/toast';
	import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
	import type { CreateWordDetailsRequest } from '$words/api-client/api/http-post-create-word-details';
	import type { AiActionButtonProps } from '$lib/components/buttons/ai-action-button/ai-action-button.types';
	import type { SingleWordResponse } from '$words/types';

	interface Props {
		bookmarkedOnlyFilter?: boolean;
	}

	let { bookmarkedOnlyFilter = false }: Props = $props();

	const wordDetailContext = getWordDetailContext();

	const selectedWordId = $derived(wordDetailContext.selectedWordId);
	const selectedWordPreview = $derived(wordDetailContext.selectedWordPreview);

	const wordQuery = createWordQuery(
		() => selectedWordId,
		() =>
			selectedWordPreview?.id && selectedWordPreview.id === selectedWordId
				? (selectedWordPreview as SingleWordResponse)
				: undefined
	);
	const generateWordManualMutation = createGenerateWordManualMutation();
	const wordDetailsMutation = createWordDetailsMutation();
	const bookmarkMutation = createToggleWordBookmarkMutation();

	const word = $derived(wordQuery.data?.id === selectedWordId ? wordQuery.data : undefined);
	const isDetailLoading = $derived(
		Boolean(selectedWordId) &&
			!word &&
			!wordQuery.isError &&
			(wordQuery.isPending || wordQuery.isFetching)
	);
	let isManualEditing = $state(false);
	let aiButtonStatus = $state<AiActionButtonProps['status']>('default');
	const isAiGeneratingDetails = $derived(generateWordManualMutation.isPending);
	const isAwaitingInitialDetailsFetch = $derived(
		Boolean(word) &&
			!word?.details &&
			!wordQuery.isFetched &&
			!isAiGeneratingDetails &&
			!isManualEditing
	);

	const isManualBusy = $derived(
		generateWordManualMutation.isPending || wordDetailsMutation.isPending
	);
	const headerSourceWord = $derived(word?.sourceWord ?? selectedWordPreview?.sourceWord ?? '');
	const isBookmarked = $derived(
		word
			? getWordBookmarked(word)
			: selectedWordPreview?.id === selectedWordId
				? getWordBookmarked(selectedWordPreview)
				: false
	);
	const isBookmarkToggling = $derived(
		Boolean(selectedWordId) &&
			bookmarkMutation.isPending &&
			bookmarkMutation.variables?.wordId === selectedWordId
	);

	function resetManualEditing() {
		isManualEditing = false;
	}

	async function handleGenerateWithAi() {
		if (!word?.sourceWord || !word.language || !wordDetailContext.selectedWordId) {
			return;
		}

		aiButtonStatus = 'loading';

		const aiToast = toast.aiProgress(
			m['components.utils.toast.ai_thinking_1'](),
			m['components.utils.toast.title_ai_pending']()
		);

		try {
			await generateWordManualMutation.mutateAsync({
				wordId: wordDetailContext.selectedWordId,
				request: {
					word: word.sourceWord,
					language: word.language
				}
			});
			aiButtonStatus = 'success';
			resetManualEditing();
			aiToast.success(m['features.words.inbox.detail.generate_with_ai_success']());
		} catch (error) {
			aiButtonStatus = 'failed';
			aiToast.error(
				getApiErrorMessage(error, m['features.words.inbox.detail.generate_with_ai_error']())
			);
		}
	}

	async function handleSaveManualDetails(request: CreateWordDetailsRequest) {
		if (!wordDetailContext.selectedWordId) {
			return;
		}

		try {
			await wordDetailsMutation.mutateAsync({
				wordId: wordDetailContext.selectedWordId,
				request
			});
			resetManualEditing();
			toast.success(m['features.words.inbox.detail.manual_save_success']());
		} catch (error) {
			toast.error(getApiErrorMessage(error, m['features.words.inbox.detail.manual_save_error']()));
		}
	}

	let headingElement = $state<HTMLElement | undefined>();
	let focusedForWordId: string | null = null;

	/**
	 * Below `lg` the open detail replaces the list, so the activated row disappears: move focus to
	 * the word heading. On desktop the row stays visible and keeps focus.
	 */
	$effect(() => {
		const id = wordDetailContext.selectedWordId;

		if (!wordDetailContext.isOpened || !id || !headingElement || focusedForWordId === id) {
			return;
		}

		focusedForWordId = id;

		if (!globalThis.matchMedia('(min-width: 1024px)').matches) {
			headingElement.focus();
		}
	});

	$effect(() => {
		if (!wordDetailContext.isOpened) {
			focusedForWordId = null;
		}
	});

	function handleClose() {
		resetManualEditing();
		closeWordDetail(wordDetailContext);
	}

	function handleWordDeleted() {
		resetManualEditing();
		closeWordDetail(wordDetailContext);
	}

	$effect(() => {
		void wordDetailContext.selectedWordId;
		resetManualEditing();
		aiButtonStatus = 'default';
	});

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			handleClose();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#snippet emphasized(text: string, class_ = '')}
	{#each parseEmphasisText(text) as part, index (index)}
		{#if part.emphasized}
			<span class={cn('rounded-chip bg-highlight/90 px-1 py-px font-medium', class_)}>
				{part.text}
			</span>
		{:else}
			{part.text}
		{/if}
	{/each}
{/snippet}

<div
	class="flex h-full min-h-0 w-full flex-col overflow-hidden"
	data-testid={E2E_TEST_IDS.inbox.detailPanel}
	aria-hidden={!wordDetailContext.isOpened}
	inert={!wordDetailContext.isOpened}
>
	{#if wordDetailContext.selectedWordId}
		<Panel as="div" padding="none" gap="sm" class="h-full min-h-0 w-full min-w-0 overflow-hidden">
			<div
				class="flex w-full shrink-0 items-start justify-between gap-3 border-b border-line-subtle p-5 sm:px-6"
			>
				<div class="min-w-0 flex-1">
					<p class="text-xs font-medium tracking-wide text-ink-muted uppercase">
						{m['features.words.inbox.detail.title']()}
					</p>

					{#if word}
						<div class="mt-1 flex flex-wrap items-center gap-2">
							<h2 bind:this={headingElement} tabindex="-1" class="heading-4 break-words">
								{word.sourceWord}
							</h2>
							{#if word.type}
								<Badge color={getWordTypeBadgeColor(word.type)}>
									{getWordTypeLabel(word.type)}
								</Badge>
							{/if}
							<PlayTextAudio
								text={word.sourceWord ?? ''}
								id={`source-word-${selectedWordId}`}
								language={word.language}
								dataTestId={E2E_TEST_IDS.inbox.detailSourceWordTts}
							/>
							{#if selectedWordId}
								<WordBookmarkButton
									bookmarked={isBookmarked}
									disabled={isBookmarkToggling}
									ariaLabel={isBookmarked
										? m['features.words.inbox.row.remove_bookmark']({ word: headerSourceWord })
										: m['features.words.inbox.row.add_bookmark']({ word: headerSourceWord })}
									dataTestId={E2E_TEST_IDS.inbox.detailBookmark}
									onToggle={() => {
										bookmarkMutation.mutate({
											wordId: selectedWordId,
											bookmarkedOnlyFilter
										});
									}}
								/>
							{/if}
						</div>
						{#if word.translation}
							<p class="mt-0.5 text-base text-ink-muted">{word.translation}</p>
						{/if}
					{:else if isDetailLoading}
						<div class="mt-1 flex flex-col gap-2.5">
							<div class="flex items-center gap-2">
								<Skeleton class="h-7 w-44 rounded-chip bg-accent-soft" />
								<Skeleton class="h-6 w-14 rounded-full bg-accent-soft" />
							</div>
							<Skeleton class="h-5 w-36 rounded-chip bg-accent-soft" />
						</div>
					{/if}
				</div>

				<div class="flex shrink-0 items-center gap-1">
					{#if selectedWordId && headerSourceWord}
						<WordDeleteButton
							wordId={selectedWordId}
							sourceWord={headerSourceWord}
							dataTestId={E2E_TEST_IDS.inbox.detailDelete}
							onDeleted={handleWordDeleted}
						/>
					{/if}
					<IconButton
						class="shrink-0"
						type="OUTLINED"
						variant="TEXT"
						icon={X}
						ariaLabel={m['features.words.inbox.detail.close']()}
						dataTestId={E2E_TEST_IDS.inbox.detailClose}
						onClick={handleClose}
					/>
				</div>
			</div>

			<div class="flex min-h-0 flex-1 flex-col overflow-hidden">
				{#if isDetailLoading}
					<WordDetailPanelSkeleton />
				{:else if wordQuery.isError}
					<div class="flex flex-1 items-center p-5 sm:p-6">
						<StatusPanel
							class="w-full"
							variant="error"
							header={m['features.words.inbox.detail.error_header']()}
							description={getApiErrorMessage(
								wordQuery.error,
								m['features.words.inbox.detail.error_description']()
							)}
							primaryButton={{
								label: m['features.words.inbox.detail.try_again'](),
								onClick: () => wordQuery.refetch()
							}}
						/>
					</div>
				{:else if word}
					<div
						class={cn(
							'flex min-h-0 flex-1 flex-col gap-6 p-5 sm:p-6',
							'overflow-x-hidden overflow-y-auto'
						)}
					>
						{#if word.extraMark || word.bank?.name || word.progress}
							<div class="flex flex-wrap items-center gap-1.5">
								{#if word.extraMark}
									<WordExtraMarkBadge mark={word.extraMark} />
								{/if}
								{#if word.bank?.name}
									<Pill>
										<BankGroupColorDot color={word.bank.bankGroup?.color} />
										{word.bank.name}
									</Pill>
								{/if}
								{#if word.progress?.masteredAt}
									<Pill tone="score-high">{m['features.words.inbox.detail.progress_completed']()}</Pill>
								{:else if word.progress?.masteryLevel !== undefined}
									<Pill>
										{m['features.words.inbox.detail.progress_level']({ level: word.progress.masteryLevel })}
									</Pill>
								{/if}
							</div>
						{/if}

						{#if word.definition}
							<section class="flex flex-col gap-3">
								<SectionHeader
									icon={BookOpen}
									level="h3"
									title={m['features.words.inbox.detail.definition']()}
								/>
								<p class="text-sm leading-relaxed text-ink-muted">
									{@render emphasized(word.definition, 'text-ink')}
								</p>
							</section>
						{/if}

						{#if word.details}
							{@const details = word.details}

							{#if details.useCases?.length}
								<section class="flex flex-col gap-3">
									<SectionHeader
										icon={ListChecks}
										level="h3"
										title={m['features.words.inbox.detail.use_cases']()}
									/>
									<ul class="flex flex-col divide-y divide-line-subtle">
										{#each details.useCases as useCase (useCase)}
											<li class="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0">
												<ArrowRight class="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
												<p class="min-w-0 flex-1 text-sm leading-relaxed text-ink-muted">
													{capitalizeFirstLetter(useCase)}
												</p>
											</li>
										{/each}
									</ul>
								</section>
							{/if}

							{#if details.synonyms?.length}
								<section class="flex flex-col gap-3" data-testid={E2E_TEST_IDS.inbox.detailSynonyms}>
									<SectionHeader
										icon={Equal}
										level="h3"
										title={m['features.words.inbox.detail.synonyms']()}
									/>
									<ul class="flex flex-wrap gap-2">
										{#each details.synonyms as synonym (synonym)}
											<li><Pill class="px-2.5 py-1">{synonym}</Pill></li>
										{/each}
									</ul>
								</section>
							{/if}

							{#if details.antonyms?.length}
								<section class="flex flex-col gap-3">
									<SectionHeader
										icon={EqualNot}
										level="h3"
										title={m['features.words.inbox.detail.antonyms']()}
									/>
									<ul class="flex flex-wrap gap-2">
										{#each details.antonyms as antonym (antonym)}
											<li><Pill class="px-2.5 py-1">{antonym}</Pill></li>
										{/each}
									</ul>
								</section>
							{/if}

							{#if details.exampleSentences?.length}
								<section class="flex flex-col gap-3">
									<SectionHeader
										icon={MessageSquareQuote}
										level="h3"
										title={m['features.words.inbox.detail.example_sentences']()}
									/>
									<ul class="flex flex-col divide-y divide-line-subtle">
										{#each details.exampleSentences as example, exampleIndex (example.sentence)}
											<li class="py-3 first:pt-0 last:pb-0">
												<div class="flex items-start gap-2">
													<div class="min-w-0 flex-1">
														{#if example.context}
															<p class="mb-1 text-xs font-medium tracking-wide text-ink-muted uppercase">
																{example.context}
															</p>
														{/if}
														<p class="text-sm leading-relaxed text-ink">
															{@render emphasized(example.sentence)}
														</p>
													</div>
													<PlayTextAudio
														text={stripEmphasisMarkers(example.sentence)}
														id={`example-sentence-${selectedWordId}-${exampleIndex}`}
														language={word.language}
														dataTestId={E2E_TEST_IDS.inbox.detailExampleSentenceTts(exampleIndex)}
													/>
												</div>
												{#if example.translation}
													<div class="mt-2 flex items-start gap-2 border-l border-line pl-3">
														<CornerDownRight class="mt-0.5 size-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
														<p class="min-w-0 flex-1 text-sm leading-relaxed text-ink-muted">
															{@render emphasized(example.translation, 'text-ink')}
														</p>
													</div>
												{/if}
											</li>
										{/each}
									</ul>
								</section>
							{/if}

							{#if details.collocations?.length}
								<section class="flex flex-col gap-3">
									<SectionHeader
										icon={Link2}
										level="h3"
										title={m['features.words.inbox.detail.collocations']()}
									/>
									<ul class="flex flex-col divide-y divide-line-subtle">
										{#each details.collocations as collocation (collocation.phrase)}
											<li class="py-2.5 first:pt-0 last:pb-0">
												<span class="text-sm font-semibold text-ink">{collocation.phrase}</span>
												{#if collocation.translation}
													<span class="px-1 text-ink-muted" aria-hidden="true">·</span>
													<span class="text-sm text-ink-muted">{collocation.translation}</span>
												{/if}
											</li>
										{/each}
									</ul>
								</section>
							{/if}

							{#if details.commonMistakes?.length}
								<section class="flex flex-col gap-3">
									<SectionHeader
										icon={TriangleAlert}
										level="h3"
										title={m['features.words.inbox.detail.common_mistakes']()}
									/>
									<ul class="flex flex-col divide-y divide-line-subtle">
										{#each details.commonMistakes as mistake (mistake)}
											<li class="py-2.5 text-sm leading-relaxed text-ink-muted first:pt-0 last:pb-0">
												{@render emphasized(mistake, 'text-ink')}
											</li>
										{/each}
									</ul>
								</section>
							{/if}
						{:else if isAiGeneratingDetails}
							<WordDetailPanelAiSkeleton />
						{:else if isAwaitingInitialDetailsFetch}
							<WordDetailPanelDetailsPendingSkeleton />
						{:else if isManualEditing}
							<WordDetailManualForm
								disabled={isManualBusy}
								onCancel={resetManualEditing}
								onSave={handleSaveManualDetails}
							/>
						{:else}
							<div
								class="flex flex-1 flex-col items-center justify-center gap-5"
								data-testid={E2E_TEST_IDS.inbox.detailEmptyState}
							>
								<StatusPanel
									class="flex-none !px-0 !py-0"
									variant="information"
									header={m['features.words.inbox.detail.no_details_header']()}
									description={m['features.words.inbox.detail.no_details_description']()}
								/>

								<div class="flex w-full max-w-md flex-col gap-2 sm:flex-row sm:justify-center">
									<AiActionButton
										class="h-10 w-full sm:w-auto sm:min-w-44"
										dataTestId={E2E_TEST_IDS.inbox.detailGenerateWithAi}
										bind:status={aiButtonStatus}
										disabled={isManualBusy || !word.sourceWord || !word.language}
										onclick={handleGenerateWithAi}
										labels={{
											default: m['features.words.inbox.detail.generate_with_ai'](),
											loading: m['features.words.inbox.detail.generate_with_ai_loading'](),
											success: m['components.utils.generate-with-ai.success'](),
											failed: m['components.utils.generate-with-ai.failed']()
										}}
									/>

									<Button
										type="OUTLINED"
										variant="TEXT"
										class="w-full sm:w-auto sm:min-w-44"
										disabled={isManualBusy}
										dataTestId={E2E_TEST_IDS.inbox.detailFillManually}
										onClick={() => {
											isManualEditing = true;
										}}
									>
										<PenLine class="size-4 shrink-0" aria-hidden="true" />
										{m['features.words.inbox.detail.fill_manually']()}
									</Button>
								</div>
							</div>
						{/if}
					</div>
				{/if}
			</div>
		</Panel>
	{/if}
</div>
