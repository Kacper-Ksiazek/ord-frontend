<script lang="ts">
	import type { SentencesWritingAnswers, SentencesWritingTopic } from '$games/types';
	import {
		createFinishSentencesWritingGameMutation,
		createStartSentencesWritingGameMutation
	} from '$games/api-client';
	import { GameShell } from '$games/shared/components/game-shell';
	import { SentencesWritingBoard } from './components/sentences-writing-board';
	import { SentencesWritingReview } from './components/sentences-writing-review';

	const startMutation = createStartSentencesWritingGameMutation();
	const finishMutation = createFinishSentencesWritingGameMutation();

	/** The review shows the learner's own texts, and the API does not send them back. */
	let played = $state.raw<{ topics: SentencesWritingTopic[]; answers: SentencesWritingAnswers }>({
		topics: [],
		answers: {}
	});
</script>

<GameShell
	type="SENTENCES_WRITING"
	startGame={startMutation.mutateAsync}
	finishGame={finishMutation.mutateAsync}
>
	{#snippet play({ game, finish })}
		<SentencesWritingBoard
			topics={game.instruction}
			onFinish={(answers) => {
				played = { topics: game.instruction, answers };
				void finish(answers);
			}}
		/>
	{/snippet}

	{#snippet review(reviewedSentences)}
		<SentencesWritingReview {reviewedSentences} {...played} />
	{/snippet}
</GameShell>
