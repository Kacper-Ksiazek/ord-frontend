<script lang="ts">
	import type { FinishedWordsTypingGame, StartedWordsTypingGame } from '$games/types';
	import { QueryClient, QueryClientProvider } from '@tanstack/svelte-query';
	import WordsTypingReview from '$games/pages/words-typing/components/words-typing-review.svelte';
	import { GameShell } from '$games/shared/components/game-shell';
	import { Button } from '$lib/components/buttons/button';
	import { Panel } from '$lib/components/layout';
	import { FINISHED_GAME, STARTED_GAME } from './game-shell.fixtures';

	interface Props {
		/** Stands in for the start mutation */
		startGame: () => Promise<StartedWordsTypingGame>;
		/** Stands in for the finish mutation */
		finishGame: () => Promise<FinishedWordsTypingGame>;
	}

	let { startGame, finishGame }: Props = $props();

	const queryClient = new QueryClient();
</script>

<QueryClientProvider client={queryClient}>
	<GameShell type="WORDS_TYPING" {startGame} {finishGame}>
		{#snippet play({ game, finish })}
			<Panel class="items-start">
				<ul class="flex flex-col gap-2">
					{#each game.instruction as question (question.id)}
						<li class="body-small">{question.clue} ({question.word})</li>
					{/each}
				</ul>
				<Button onClick={() => finish([])}>Finish</Button>
			</Panel>
		{/snippet}

		{#snippet review(answers)}
			<WordsTypingReview
				questions={STARTED_GAME.instruction}
				{answers}
				gameMaxScore={FINISHED_GAME.maxScore}
				totalScore={FINISHED_GAME.score}
			/>
		{/snippet}
	</GameShell>
</QueryClientProvider>
