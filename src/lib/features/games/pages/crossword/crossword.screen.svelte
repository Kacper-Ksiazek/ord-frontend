<script lang="ts">
	import {
		createFinishCrosswordGameMutation,
		createStartCrosswordGameMutation
	} from '$games/api-client';
	import { GameShell } from '$games/shared/components/game-shell';
	import { CrosswordBoard } from './components/crossword-board';
	import { CrosswordReview } from './components/crossword-review';

	const startMutation = createStartCrosswordGameMutation();
	const finishMutation = createFinishCrosswordGameMutation();
</script>

<GameShell
	type="CROSSWORD"
	isWide
	startGame={startMutation.mutateAsync}
	finishGame={finishMutation.mutateAsync}
>
	{#snippet play({ game, finish })}
		<CrosswordBoard instruction={game.instruction} onFinish={finish} />
	{/snippet}

	{#snippet review(answers)}
		{#if startMutation.data}
			<CrosswordReview instruction={startMutation.data.instruction} {answers} />
		{/if}
	{/snippet}
</GameShell>
