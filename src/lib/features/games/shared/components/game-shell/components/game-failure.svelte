<script lang="ts">
	import type { GameDifficulty } from '$games/types';
	import { goto } from '$app/navigation';
	import { CHALLENGES_PATH } from '$games/shared/constants/games';
	import { getGameErrorKind } from '$games/shared/utils/get-game-error-kind';
	import { E2E_TEST_IDS } from '$games/testing/test-ids';
	import { Panel } from '$lib/components/layout';
	import { StatusPanel } from '$lib/components/utils/status-panel';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		error: unknown;
		difficulty: GameDifficulty;
		onRestart: () => void;
	}

	let { error, difficulty, onRestart }: Props = $props();

	const kind = $derived(getGameErrorKind(error));

	const notEnoughWordsDescription = $derived(
		[
			m['features.games.shared.not_enough_words.description'](),
			difficulty !== 'EASY' && m['features.games.shared.not_enough_words.easier_hint']()
		]
			.filter(Boolean)
			.join(' ')
	);

	const backButton = $derived({
		label: m['features.games.shared.back_to_list'](),
		onClick: () => void goto(CHALLENGES_PATH, { replace: true })
	});
</script>

<Panel padding="none" role="alert">
	{#if kind === 'NOT_ENOUGH_WORDS'}
		<div data-testid={E2E_TEST_IDS.shell.notEnoughWords}>
			<StatusPanel
				variant="information"
				header={m['features.games.shared.not_enough_words.header']()}
				description={notEnoughWordsDescription}
				primaryButton={{
					label: m['features.games.shared.not_enough_words.add_words'](),
					onClick: () => void goto('/words')
				}}
				secondaryButton={backButton}
			/>
		</div>
	{:else if kind === 'LANGUAGE_NOT_SET_UP'}
		<StatusPanel
			variant="information"
			header={m['features.games.shared.language_not_set_up.header']()}
			description={m['features.games.shared.language_not_set_up.description']()}
			primaryButton={{ label: m['features.games.shared.try_again'](), onClick: onRestart }}
			secondaryButton={backButton}
		/>
	{:else if kind === 'GAME_NOT_FOUND'}
		<div data-testid={E2E_TEST_IDS.shell.gone}>
			<StatusPanel
				variant="information"
				header={m['features.games.shared.gone.header']()}
				description={m['features.games.shared.gone.description']()}
				primaryButton={{ label: m['features.games.shared.play_again'](), onClick: onRestart }}
				secondaryButton={backButton}
			/>
		</div>
	{:else}
		<div data-testid={E2E_TEST_IDS.shell.startError}>
			<StatusPanel
				variant="error"
				header={m['features.games.shared.start_error.header']()}
				description={m['features.games.shared.start_error.description']()}
				primaryButton={{ label: m['features.games.shared.try_again'](), onClick: onRestart }}
				secondaryButton={backButton}
			/>
		</div>
	{/if}
</Panel>
