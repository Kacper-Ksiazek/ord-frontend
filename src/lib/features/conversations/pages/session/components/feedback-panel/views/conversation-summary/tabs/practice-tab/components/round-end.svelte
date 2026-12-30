<script lang="ts">
	import { BookPlus, Check } from 'lucide-svelte';
	import { getMessagesContext } from '$conversations/pages/session/contexts/messages-context.svelte';
	import { useSavePhrases } from '$conversations/pages/session/services/use-save-phrases.svelte';
	import {
		collectPhrasesToUse,
		findPhraseForCard
	} from '$conversations/pages/session/utils/collect-phrases-to-use';
	import {
		getMissedCards,
		type PracticeRound
	} from '$conversations/pages/session/utils/practice-round';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import { Button } from '$lib/components/buttons/button';
	import * as m from '$lib/paraglide/messages.js';
	import CorrectedSentence from './corrected-sentence.svelte';

	interface Props {
		round: PracticeRound;
		isFinishing: boolean;
		onRetryFinish: () => void;
		onClose: () => void;
	}

	const { round, isFinishing, onRetryFinish, onClose }: Props = $props();

	const messagesContext = getMessagesContext();

	const missed = $derived.by(() => {
		const phrases = collectPhrasesToUse(messagesContext.messages);

		return getMissedCards(round).map(({ card, result }) => {
			const known = findPhraseForCard(phrases, card, result.correctAnswer);

			return {
				card,
				correctAnswer: result.correctAnswer,
				/** Only phrases belong in the vocabulary; a whole corrected sentence does not. */
				phraseToSave:
					card.type === 'FILL_GAP'
						? {
								phrase: known?.phrase ?? result.correctAnswer,
								meaning: known?.meaning ?? card.hint ?? undefined,
								translation: known?.tip.nativeLanguageEquivalent
							}
						: null
			};
		});
	});

	/** Read once: the round is over, so its missed cards do not change. */
	const phrases = useSavePhrases(missed.flatMap(({ phraseToSave }) => phraseToSave?.phrase ?? []));
</script>

<section class="flex flex-col gap-6" data-testid={E2E_TEST_IDS.session.practiceEnd}>
	<div class="flex flex-col gap-1">
		<h3 class="heading-3 tabular-nums outline-none">
			{m['features.conversation.session.summary.practice.end.title']({
				correct: round.cards.length - missed.length,
				total: round.cards.length
			})}
		</h3>
		<p class="text-sm text-ink-muted">
			{missed.length > 0
				? m['features.conversation.session.summary.practice.end.missed']()
				: m['features.conversation.session.summary.practice.end.all_correct']()}
		</p>
	</div>

	{#if missed.length > 0}
		<ul class="flex flex-col gap-5">
			{#each missed as { card, correctAnswer, phraseToSave } (card.id)}
				<li class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
					<CorrectedSentence {card} {correctAnswer} class="text-lg leading-relaxed text-ink-body" />

					{#if phraseToSave}
						{@const isSaved = phrases.isSaved(phraseToSave.phrase)}
						{#if isSaved}
							<p class="flex min-h-10 items-center gap-1.5 text-sm text-ink-muted" role="status">
								<Check class="size-4 shrink-0" aria-hidden="true" />
								{m['features.conversation.session.summary.practice.save.saved']()}
							</p>
						{:else}
							<div>
								<button
									type="button"
									class="inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink disabled:opacity-50"
									disabled={phrases.isBusy}
									aria-label={m['features.conversation.session.summary.practice.save.label']({
										phrase: phraseToSave.phrase
									})}
									data-testid={E2E_TEST_IDS.session.practiceSavePhrase}
									onclick={() => phrases.save(phraseToSave)}
								>
									<BookPlus class="size-4 shrink-0" aria-hidden="true" />
									{phrases.isSaving(phraseToSave.phrase)
										? m['features.conversation.session.summary.practice.save.saving']()
										: m['features.conversation.session.summary.practice.save.save']()}
								</button>
							</div>
						{/if}
					{/if}
				</li>
			{/each}
		</ul>
	{/if}

	{#if !round.isFinished && !isFinishing}
		<div class="flex flex-wrap items-center gap-3" role="alert">
			<p class="text-sm text-ink-muted">
				{m['features.conversation.session.summary.practice.end.not_saved']()}
			</p>
			<Button type="OUTLINED" variant="TEXT" onClick={onRetryFinish}>
				{m['features.conversation.session.summary.practice.card.try_again']()}
			</Button>
		</div>
	{/if}

	<div>
		<Button
			type="FILLED"
			variant="PRIMARY"
			dataTestId={E2E_TEST_IDS.session.practiceDone}
			onClick={onClose}
		>
			{m['features.conversation.session.summary.practice.end.done']()}
		</Button>
	</div>
</section>
