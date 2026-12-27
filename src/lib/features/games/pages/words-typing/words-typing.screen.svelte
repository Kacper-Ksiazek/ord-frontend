<script lang="ts">
	import {
		createFinishWordsTypingGameMutation,
		createStartWordsTypingGameMutation
	} from '$games/api-client';
	import { GameShell } from '$games/shared/components/game-shell';
	import { WORDS_TYPING_TEST_IDS } from '$games/testing/words-typing.test-ids';
	import { Button } from '$lib/components/buttons/button';
	import { Panel } from '$lib/components/layout';
	import * as m from '$lib/paraglide/messages.js';

	const startMutation = createStartWordsTypingGameMutation();
	const finishMutation = createFinishWordsTypingGameMutation();
</script>

<GameShell
	type="WORDS_TYPING"
	startGame={startMutation.mutateAsync}
	finishGame={finishMutation.mutateAsync}
>
	{#snippet play({ finish })}
		<!-- Placeholder: replace with the game, built from `game.instruction`. -->
		<Panel class="items-start">
			<p class="body-small" data-testid={WORDS_TYPING_TEST_IDS.placeholder}>
				{m['features.games.words-typing.placeholder']()}
			</p>
			<Button onClick={() => finish([])} dataTestId={WORDS_TYPING_TEST_IDS.finish}>
				{m['features.games.words-typing.finish']()}
			</Button>
		</Panel>
	{/snippet}

	{#snippet review()}
		<!-- Placeholder: replace with the reviewed answers passed to this snippet. -->
		<p class="body-small">{m['features.games.words-typing.placeholder']()}</p>
	{/snippet}
</GameShell>
