<script lang="ts">
	import type {
		CrosswordInstruction,
		FinishedCrosswordGame,
		ReviewedWordAnswer,
		WordAnswerScore
	} from '$games/types';
	import type { PillProps } from '$lib/components/data-display';
	import { Check, CircleDashed, CircleSlash, X } from 'lucide-svelte';
	import { CROSSWORD_TEST_IDS } from '$games/testing/crossword.test-ids';
	import { Pill } from '$lib/components/data-display';
	import { Panel } from '$lib/components/layout';
	import * as m from '$lib/paraglide/messages.js';
	import { buildCrosswordLayout, type CrosswordWord } from '../../utils/build-crossword-layout';
	import { getCrosswordWordLabel } from '../../utils/get-crossword-word-label';

	interface Props {
		/** The played crossword: the API returns the answers without clues and numbers. */
		instruction: CrosswordInstruction;
		answers: FinishedCrosswordGame['reviewedAnswers'];
	}

	let { instruction, answers }: Props = $props();

	type Outcome = WordAnswerScore | 'NO_ANSWER';

	const OUTCOME_PILLS: Record<Outcome, Pick<PillProps, 'tone' | 'icon'>> = {
		CORRECT: { tone: 'score-high', icon: Check },
		HALF_CORRECT: { tone: 'score-medium', icon: CircleDashed },
		INCORRECT: { tone: 'score-low', icon: X },
		NO_ANSWER: { tone: 'neutral', icon: CircleSlash }
	};

	const layout = $derived(buildCrosswordLayout(instruction));
	const answersById = $derived(new Map(answers.questions.map((answer) => [answer.id, answer])));

	function getOutcome({ userAnswer, score }: ReviewedWordAnswer): Outcome {
		return userAnswer?.trim() ? score : 'NO_ANSWER';
	}
</script>

{#snippet reviewedWord(props: { word: CrosswordWord; answer: ReviewedWordAnswer })}
	{@const outcome = getOutcome(props.answer)}
	<div class="py-3" data-testid={CROSSWORD_TEST_IDS.reviewedWord(props.word.id)}>
		<div class="flex items-center justify-between gap-4">
			<p class="caption">{getCrosswordWordLabel(props.word)}</p>
			<Pill {...OUTCOME_PILLS[outcome]}>{m[`features.games.crossword.review.${outcome}`]()}</Pill>
		</div>
		<p class="font-semibold break-words text-ink">{props.answer.expectedAnswer}</p>
		{#if outcome === 'HALF_CORRECT' || outcome === 'INCORRECT'}
			<p class="text-sm break-words text-ink">
				{m['features.games.crossword.review.your_answer']({
					answer: props.answer.userAnswer ?? ''
				})}
			</p>
		{/if}
		<p class="text-sm text-ink-muted">{props.word.clue}</p>
	</div>
{/snippet}

<div class="flex flex-col gap-4">
	<Panel class="py-2">
		{@render reviewedWord({ word: layout.finalWord, answer: answers.finalWord })}
	</Panel>

	<Panel class="py-2">
		<ul class="flex flex-col divide-y divide-line-subtle">
			{#each layout.words as word (word.id)}
				{@const answer = answersById.get(word.id)}
				{#if answer}
					<li>{@render reviewedWord({ word, answer })}</li>
				{/if}
			{/each}
		</ul>
	</Panel>
</div>
