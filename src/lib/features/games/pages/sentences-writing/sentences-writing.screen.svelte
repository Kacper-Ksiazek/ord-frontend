<script lang="ts">
	import {
		createFinishSentencesWritingGameMutation,
		createStartSentencesWritingGameMutation
	} from '$games/api-client';
	import { GameShell } from '$games/shared/components/game-shell';
	import { SENTENCES_WRITING_TEST_IDS } from '$games/testing/sentences-writing.test-ids';
	import { Button } from '$lib/components/buttons/button';
	import { Panel } from '$lib/components/layout';
	import * as m from '$lib/paraglide/messages.js';

	const startMutation = createStartSentencesWritingGameMutation();
	const finishMutation = createFinishSentencesWritingGameMutation();
</script>

<GameShell
	type="SENTENCES_WRITING"
	startGame={startMutation.mutateAsync}
	finishGame={finishMutation.mutateAsync}
>
	{#snippet play({ finish })}
		<!-- Placeholder: replace with the game, built from `game.instruction`. -->
		<Panel class="items-start">
			<p class="body-small" data-testid={SENTENCES_WRITING_TEST_IDS.placeholder}>
				{m['features.games.sentences-writing.placeholder']()}
			</p>
			<Button onClick={() => finish({})} dataTestId={SENTENCES_WRITING_TEST_IDS.finish}>
				{m['features.games.sentences-writing.finish']()}
			</Button>
		</Panel>
	{/snippet}

	{#snippet review()}
		<!-- Placeholder: replace with the reviewed answers passed to this snippet. -->
		<p class="body-small">{m['features.games.sentences-writing.placeholder']()}</p>
	{/snippet}
</GameShell>
