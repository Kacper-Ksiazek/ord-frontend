<!--
@component
One exercise of a round, straight on the page. A short answer is written inside the sentence itself, a
whole new sentence on a line below it.
-->
<script lang="ts">
	import { Check, CircleDashed } from 'lucide-svelte';
	import type { FailedAction } from '$conversations/pages/session/services/use-practice-round.svelte';
	import type { PracticeResult } from '$conversations/pages/session/utils/practice-round';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import type {
		ConversationRoundAnswerScore,
		ConversationRoundCard,
		ConversationRoundCardType
	} from '$conversations/types';
	import { Button } from '$lib/components/buttons/button';
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';
	import { splitSentence } from '../utils/split-sentence';
	import CardPrompt from './card-prompt.svelte';
	import CorrectedSentence from './corrected-sentence.svelte';

	interface Props {
		card: ConversationRoundCard;
		/** Set once the exercise has been answered. */
		result?: PracticeResult;
		position: number;
		total: number;
		answer?: string;
		isChecking?: boolean;
		/** The request to repeat after an API error. */
		failedAction?: FailedAction | null;
		/** A blank answer asks for the correct one. */
		onSubmit: (answer: string) => void;
		onNext: () => void;
	}

	let {
		card,
		result,
		position,
		total,
		answer = $bindable(''),
		isChecking = false,
		failedAction = null,
		onSubmit,
		onNext
	}: Props = $props();

	const TITLES = {
		FIX_MISTAKE: m['features.conversation.session.summary.practice.card.fix_mistake'],
		FILL_GAP: m['features.conversation.session.summary.practice.card.fill_gap'],
		SAY_IT_BETTER: m['features.conversation.session.summary.practice.card.say_it_better'],
		SAME_RULE: m['features.conversation.session.summary.practice.card.same_rule']
	} satisfies Record<ConversationRoundCardType, () => string>;

	const OUTCOMES = {
		CORRECT: m['features.conversation.session.summary.practice.result.correct'],
		HALF_CORRECT: m['features.conversation.session.summary.practice.result.half_correct'],
		INCORRECT: m['features.conversation.session.summary.practice.result.incorrect']
	} satisfies Record<ConversationRoundAnswerScore, () => string>;

	/** The API rejects longer answers. */
	const MAX_ANSWER_LENGTH = 1000;

	const FIELD =
		'rounded-none border-0 border-b-2 border-line bg-transparent font-medium text-ink outline-none transition-colors focus:border-ink disabled:opacity-60';

	const id = $props.id();
	const promptId = `${id}-prompt`;
	const titleId = `${id}-title`;
	const parts = $derived(splitSentence(card));
	const isWholeSentence = $derived(card.type === 'SAY_IT_BETTER' || card.type === 'SAME_RULE');
	const isRight = $derived(result?.score === 'CORRECT');
	const hasOwnRightAnswer = $derived(
		isRight && !!result?.answer && result.answer !== result.correctAnswer
	);

	/** A mistake starts in the field as it was written, so sending it unchanged makes no sense. */
	const canCheck = $derived(
		!isChecking && answer.trim() !== '' && answer.trim() !== card.phrase?.trim()
	);

	function check() {
		if (canCheck) onSubmit(answer.trim());
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;

		event.preventDefault();
		check();
	}
</script>

{#snippet field(className: string)}
	<input
		type="text"
		class={cn(FIELD, className)}
		aria-label={m['features.conversation.session.summary.practice.card.answer']()}
		aria-describedby="{titleId} {promptId}"
		autocomplete="off"
		spellcheck="false"
		disabled={isChecking}
		data-testid={E2E_TEST_IDS.session.practiceAnswer}
		bind:value={answer}
		onkeydown={handleKeydown}
	/>
{/snippet}

<section class="flex flex-col gap-6" data-testid={E2E_TEST_IDS.session.practiceCard}>
	<div class="flex items-baseline justify-between gap-4 text-sm text-ink-muted">
		<h3 id={titleId} class="font-medium outline-none">{TITLES[card.type]()}</h3>
		<p class="shrink-0 tabular-nums">
			{m['features.conversation.session.summary.practice.card.position']({ position, total })}
		</p>
	</div>

	{#if parts && !result}
		<div class="flex flex-col gap-3">
			<p id={promptId} class="text-xl leading-loose [overflow-wrap:anywhere] text-ink-body">
				{parts.before}<span data-autofocus={failedAction === 'show-answer' ? undefined : ''}
					>{@render field(
						cn(
							'max-w-full px-1 [field-sizing:content]',
							card.type === 'FILL_GAP' ? 'min-w-24' : 'min-w-12'
						)
					)}</span
				>{parts.after}
				{#if card.type === 'FILL_GAP' && card.hint}
					<span class="mt-2 block text-sm text-ink-muted">{card.hint}</span>
				{/if}
			</p>
		</div>
	{:else if !result || !parts}
		<CardPrompt {card} id={promptId} />

		{#if !result}
			<div data-autofocus={failedAction === 'show-answer' ? undefined : ''}>
				{#if isWholeSentence}
					<textarea
						rows="1"
						maxlength={MAX_ANSWER_LENGTH}
						class={cn(FIELD, 'w-full resize-none py-2 text-xl leading-relaxed [field-sizing:content]')}
						aria-label={m['features.conversation.session.summary.practice.card.answer']()}
						aria-describedby="{titleId} {promptId}"
						disabled={isChecking}
						data-testid={E2E_TEST_IDS.session.practiceAnswer}
						bind:value={answer}
						onkeydown={handleKeydown}
					></textarea>
				{:else}
					{@render field('w-full py-2 text-xl')}
				{/if}
			</div>
		{/if}
	{/if}

	{#if !result && failedAction}
		<p class="text-sm text-danger" role="alert">
			{failedAction === 'check'
				? m['features.conversation.session.summary.practice.card.failed']()
				: m['features.conversation.session.summary.practice.card.show_answer_failed']()}
		</p>
	{/if}

	<!-- Always in the page, so that screen readers announce the result when it appears. -->
	<div role="status" class={cn(!result && '-mt-6')}>
		{#if result}
			<div class="flex flex-col gap-3" data-testid={E2E_TEST_IDS.session.practiceResult}>
				{#if isWholeSentence}
					{#if result.answer && result.answer !== result.correctAnswer}
						<p class="text-xl leading-relaxed [overflow-wrap:anywhere] text-ink">{result.answer}</p>
					{/if}
					<div>
						<p class="text-sm text-ink-muted">
							{m['features.conversation.session.summary.practice.result.natural_version']()}
						</p>
						<p class="text-xl leading-relaxed font-semibold [overflow-wrap:anywhere] text-ink">
							{result.correctAnswer}
						</p>
					</div>
				{:else}
					<!-- Read out first: on its own, the sentence mixes the wrong and the right words. -->
					<p class="sr-only">
						{m['features.conversation.session.summary.practice.result.correct_version']()}
						{result.correctAnswer}
					</p>
					<CorrectedSentence
						{card}
						correctAnswer={hasOwnRightAnswer ? result.answer : result.correctAnswer}
						wrongAnswer={isRight ? null : result.answer || card.phrase}
						class="text-xl leading-relaxed text-ink-body"
					/>
					{#if card.type === 'FILL_GAP' && card.hint}
						<p class="text-sm text-ink-muted">{card.hint}</p>
					{/if}
				{/if}

				{#if result.answer || result.feedback}
					<p class="text-sm leading-relaxed text-ink-body">
						{#if result.answer}
							<span class="font-medium text-ink">
								{#if isRight}
									<Check class="mr-1 inline size-4 text-score-high" aria-hidden="true" />
								{:else}
									<CircleDashed class="mr-1 inline size-4" aria-hidden="true" />
								{/if}{OUTCOMES[result.score]()}
							</span>
						{/if}
						{result.feedback}
					</p>
				{/if}
			</div>
		{/if}
	</div>

	{#if result}
		<div data-autofocus>
			<Button dataTestId={E2E_TEST_IDS.session.practiceNext} onClick={onNext}>
				{position === total
					? m['features.conversation.session.summary.practice.card.see_result']()
					: m['features.conversation.session.summary.practice.card.next']()}
			</Button>
		</div>
	{:else}
		<div class="flex flex-wrap items-center gap-4">
			<Button disabled={!canCheck} dataTestId={E2E_TEST_IDS.session.practiceCheck} onClick={check}>
				{#if isChecking}
					{m['features.conversation.session.summary.practice.card.checking']()}
				{:else if failedAction === 'check'}
					{m['features.conversation.session.summary.practice.card.try_again']()}
				{:else}
					{m['features.conversation.session.summary.practice.card.check']()}
				{/if}
			</Button>
			<div data-autofocus={failedAction === 'show-answer' ? '' : undefined}>
				<button
					type="button"
					class="min-h-10 cursor-pointer rounded-control px-1 text-sm font-medium text-ink-muted transition-colors hover:text-ink disabled:opacity-50"
					disabled={isChecking}
					data-testid={E2E_TEST_IDS.session.practiceShowAnswer}
					onclick={() => onSubmit('')}
				>
					{m['features.conversation.session.summary.practice.card.show_answer']()}
				</button>
			</div>
		</div>
	{/if}
</section>
