<script lang="ts">
	import { Check, CircleDashed } from 'lucide-svelte';
	import type { PracticeResult } from '$conversations/pages/session/utils/practice-round';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import type { ConversationRoundAnswerScore, ConversationRoundCard } from '$conversations/types';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		card: ConversationRoundCard;
		result: PracticeResult;
	}

	const { card, result }: Props = $props();

	const OUTCOMES = {
		CORRECT: m['features.conversation.session.summary.practice.result.correct'],
		HALF_CORRECT: m['features.conversation.session.summary.practice.result.half_correct'],
		INCORRECT: m['features.conversation.session.summary.practice.result.incorrect']
	} satisfies Record<ConversationRoundAnswerScore, () => string>;

	const Icon = $derived(result.score === 'CORRECT' ? Check : CircleDashed);
	const hasNaturalVersion = $derived(card.type === 'SAY_IT_BETTER' || card.type === 'SAME_RULE');
</script>

<div class="flex flex-col gap-2" data-testid={E2E_TEST_IDS.session.practiceResult}>
	{#if result.answer}
		<p class="flex items-center gap-1.5 text-sm font-medium text-ink">
			<Icon class="size-4 shrink-0" aria-hidden="true" />
			{OUTCOMES[result.score]()}
		</p>
		{#if result.answer !== result.correctAnswer}
			<p class="text-sm [overflow-wrap:anywhere] text-ink-muted">
				{m['features.conversation.session.summary.practice.result.your_answer']({
					answer: result.answer
				})}
			</p>
		{/if}
	{/if}

	<div>
		<p class="text-sm text-ink-muted">
			{hasNaturalVersion
				? m['features.conversation.session.summary.practice.result.natural_version']()
				: m['features.conversation.session.summary.practice.result.correct_version']()}
		</p>
		<p class="leading-relaxed font-semibold [overflow-wrap:anywhere] text-ink">
			{result.correctAnswer}
		</p>
	</div>

	{#if result.feedback}
		<p class="text-sm leading-relaxed text-ink">{result.feedback}</p>
	{/if}
</div>
