<script lang="ts">
	import type {
		IdentifiableReviewedWordAnswer,
		WordAnswerScore,
		WordsTypingQuestion
	} from '$games/types';
	import type { PillTone } from '$lib/components/data-display';
	import { Check, EqualApproximately, X } from 'lucide-svelte';
	import { WORDS_TYPING_TEST_IDS } from '$games/testing/words-typing.test-ids';
	import { Pill } from '$lib/components/data-display';
	import { Panel } from '$lib/components/layout';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		/** The clues, in the order they were played */
		questions: WordsTypingQuestion[];
		answers: IdentifiableReviewedWordAnswer[];
	}

	let { questions, answers }: Props = $props();

	const OUTCOMES: Record<
		WordAnswerScore,
		{ label: () => string; icon: LucideIcon; tone: PillTone }
	> = {
		CORRECT: {
			label: m['features.games.words-typing.review.correct'],
			icon: Check,
			tone: 'score-perfect'
		},
		HALF_CORRECT: {
			label: m['features.games.words-typing.review.almost'],
			icon: EqualApproximately,
			tone: 'score-medium'
		},
		INCORRECT: {
			label: m['features.games.words-typing.review.incorrect'],
			icon: X,
			tone: 'score-low'
		}
	};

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
			{@const outcome = OUTCOMES[row.score]}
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
				<Pill tone={outcome.tone} icon={outcome.icon}>{outcome.label()}</Pill>
			</li>
		{/each}
	</ol>
</Panel>
