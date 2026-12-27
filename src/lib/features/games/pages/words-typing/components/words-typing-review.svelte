<script lang="ts">
	import type { IdentifiableReviewedWordAnswer, WordsTypingQuestion } from '$games/types';
	import { AnswerOutcomePill } from '$games/shared/components/answer-outcome-pill';
	import { WORDS_TYPING_TEST_IDS } from '$games/testing/words-typing.test-ids';
	import { Panel } from '$lib/components/layout';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		/** The clues, in the order they were played */
		questions: WordsTypingQuestion[];
		answers: IdentifiableReviewedWordAnswer[];
	}

	let { questions, answers }: Props = $props();

	const rows = $derived(
		questions.flatMap(({ id, clue }) => {
			const answer = answers.find((reviewed) => reviewed.id === id);

			return answer ? [{ ...answer, clue }] : [];
		})
	);
</script>

<Panel class="py-0">
	<ol class="flex flex-col divide-y divide-line-subtle">
		{#each rows as row (row.id)}
			<li
				class="flex items-start justify-between gap-4 py-4"
				data-testid={WORDS_TYPING_TEST_IDS.reviewedAnswer}
			>
				<div class="flex min-w-0 flex-col gap-2">
					<p class="body-small">{row.clue}</p>
					<dl class="flex flex-wrap gap-x-8 gap-y-2">
						<div class="min-w-0">
							<dt class="caption">{m['features.games.words-typing.review.your_answer']()}</dt>
							<dd
								class={[
									'text-sm break-words',
									row.userAnswer ? 'font-semibold text-ink' : 'text-ink-muted'
								]}
							>
								{row.userAnswer || m['features.games.words-typing.review.no_answer']()}
							</dd>
						</div>
						<div class="min-w-0">
							<dt class="caption">{m['features.games.words-typing.review.correct_word']()}</dt>
							<dd class="text-sm font-semibold break-words text-ink">{row.expectedAnswer}</dd>
						</div>
					</dl>
				</div>
				<AnswerOutcomePill answer={row} />
			</li>
		{/each}
	</ol>
</Panel>
