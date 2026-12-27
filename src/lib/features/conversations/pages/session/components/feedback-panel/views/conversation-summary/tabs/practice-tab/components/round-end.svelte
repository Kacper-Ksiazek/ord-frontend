<script lang="ts">
	import { BookPlus, Check, Flag } from 'lucide-svelte';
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
	import { Panel, SectionHeader } from '$lib/components/layout';
	import * as m from '$lib/paraglide/messages.js';
	import CardPrompt from './card-prompt.svelte';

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

<Panel gap="sm" dataTestId={E2E_TEST_IDS.session.practiceEnd}>
	<SectionHeader
		icon={Flag}
		level="h3"
		title={m['features.conversation.session.summary.practice.end.title']({
			correct: round.cards.length - missed.length,
			total: round.cards.length
		})}
		subtitle={missed.length > 0
			? m['features.conversation.session.summary.practice.end.missed']()
			: m['features.conversation.session.summary.practice.end.all_correct']()}
	/>

	{#if missed.length > 0}
		<ul class="flex flex-col divide-y divide-line-subtle">
			{#each missed as { card, correctAnswer, phraseToSave } (card.id)}
				<li class="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
					<CardPrompt {card} />
					<p class="leading-relaxed font-semibold [overflow-wrap:anywhere] text-ink">
						{correctAnswer}
					</p>

					{#if phraseToSave}
						{@const isSaved = phrases.isSaved(phraseToSave.phrase)}
						{#if isSaved}
							<p class="flex min-h-10 items-center gap-1.5 text-sm text-ink-muted" role="status">
								<Check class="size-4 shrink-0" aria-hidden="true" />
								{m['features.conversation.session.summary.practice.save.saved']()}
							</p>
						{:else}
							<div>
								<Button
									type="OUTLINED"
									variant="TEXT"
									disabled={phrases.isBusy}
									ariaLabel={m['features.conversation.session.summary.practice.save.label']({
										phrase: phraseToSave.phrase
									})}
									dataTestId={E2E_TEST_IDS.session.practiceSavePhrase}
									onClick={() => phrases.save(phraseToSave)}
								>
									<BookPlus class="size-4 shrink-0" aria-hidden="true" />
									{phrases.isSaving(phraseToSave.phrase)
										? m['features.conversation.session.summary.practice.save.saving']()
										: m['features.conversation.session.summary.practice.save.save']()}
								</Button>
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

	<div data-autofocus>
		<Button
			type="FILLED"
			variant="PRIMARY"
			dataTestId={E2E_TEST_IDS.session.practiceDone}
			onClick={onClose}
		>
			{m['features.conversation.session.summary.practice.end.done']()}
		</Button>
	</div>
</Panel>
