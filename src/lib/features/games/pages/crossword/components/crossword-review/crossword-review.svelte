<script lang="ts">
	import type {
		CrosswordInstruction,
		FinishedCrosswordGame,
		ReviewedWordAnswer
	} from '$games/types';
	import { AnswerOutcomePill } from '$games/shared/components/answer-outcome-pill';
	import { CROSSWORD_TEST_IDS } from '$games/testing/crossword.test-ids';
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

	const layout = $derived(buildCrosswordLayout(instruction));
	const answersById = $derived(new Map(answers.questions.map((answer) => [answer.id, answer])));
</script>

{#snippet reviewedWord(props: { word: CrosswordWord; answer: ReviewedWordAnswer })}
	<div class="py-3" data-testid={CROSSWORD_TEST_IDS.reviewedWord(props.word.id)}>
		<div class="flex items-center justify-between gap-4">
			<p class="caption">{getCrosswordWordLabel(props.word)}</p>
			<AnswerOutcomePill answer={props.answer} />
		</div>
		<p class="font-semibold break-words text-ink">{props.answer.expectedAnswer}</p>
		{#if props.answer.userAnswer?.trim() && props.answer.score !== 'CORRECT'}
			<p class="text-sm break-words text-ink">
				{m['features.games.crossword.review.your_answer']({
					answer: props.answer.userAnswer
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
