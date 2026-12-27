<script lang="ts">
	import {
		createFinishCrosswordGameMutation,
		createStartCrosswordGameMutation
	} from '$games/api-client';
	import { GameShell } from '$games/shared/components/game-shell';
	import { CROSSWORD_TEST_IDS } from '$games/testing/crossword.test-ids';
	import { Button } from '$lib/components/buttons/button';
	import { Panel } from '$lib/components/layout';
	import * as m from '$lib/paraglide/messages.js';

	const startMutation = createStartCrosswordGameMutation();
	const finishMutation = createFinishCrosswordGameMutation();
</script>

<GameShell
	type="CROSSWORD"
	startGame={startMutation.mutateAsync}
	finishGame={finishMutation.mutateAsync}
>
	{#snippet play({ finish })}
		<!-- Placeholder: replace with the game, built from `game.instruction`. -->
		<Panel class="items-start">
			<p class="body-small" data-testid={CROSSWORD_TEST_IDS.placeholder}>
				{m['features.games.crossword.placeholder']()}
			</p>
			<Button
				onClick={() => finish({ finalWord: '', questions: [] })}
				dataTestId={CROSSWORD_TEST_IDS.finish}
			>
				{m['features.games.crossword.finish']()}
			</Button>
		</Panel>
	{/snippet}

	{#snippet review()}
		<!-- Placeholder: replace with the reviewed answers passed to this snippet. -->
		<p class="body-small">{m['features.games.crossword.placeholder']()}</p>
	{/snippet}
</GameShell>
