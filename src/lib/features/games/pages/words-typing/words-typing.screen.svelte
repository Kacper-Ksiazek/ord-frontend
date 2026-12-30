<script lang="ts">
	import {
		createFinishWordsTypingGameMutation,
		createStartWordsTypingGameMutation
	} from '$games/api-client';
	import { GameShell } from '$games/shared/components/game-shell';
	import WordsTypingBoard from './components/words-typing-board.svelte';
	import WordsTypingReview from './components/words-typing-review.svelte';

	const startMutation = createStartWordsTypingGameMutation();
	const finishMutation = createFinishWordsTypingGameMutation();
</script>

<GameShell
	type="WORDS_TYPING"
	startGame={startMutation.mutateAsync}
	finishGame={finishMutation.mutateAsync}
>
	{#snippet play({ game, finish })}
		<WordsTypingBoard questions={game.instruction} onFinish={finish} />
	{/snippet}

	{#snippet review(answers)}
		<!-- The API reviews the answers without the clues; the start response still has them. -->
		<WordsTypingReview
			questions={startMutation.data?.instruction ?? []}
			{answers}
			gameMaxScore={finishMutation.data?.maxScore ?? 600}
			totalScore={finishMutation.data?.score ?? 0}
		/>
	{/snippet}
</GameShell>
