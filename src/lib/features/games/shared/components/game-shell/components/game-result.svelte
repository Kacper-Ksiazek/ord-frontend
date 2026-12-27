<script lang="ts">
	import type { FinishedGame, GameDifficulty } from '$games/types';
	import type { Snippet } from 'svelte';
	import { RotateCcw } from 'lucide-svelte';
	import { goto } from '$app/navigation';
	import { CHALLENGES_PATH } from '$games/shared/constants/games';
	import {
		GAME_GRADE_TONES,
		getGameDifficultyLabel,
		getGameGradeLabel
	} from '$games/shared/utils/get-game-labels';
	import { focusOnMount } from '$games/shared/utils/focus-on-mount';
	import { E2E_TEST_IDS } from '$games/testing/test-ids';
	import { Button } from '$lib/components/buttons/button';
	import { Pill } from '$lib/components/data-display';
	import * as m from '$lib/paraglide/messages.js';
	import { formatTime } from '$lib/utils/format-time';

	interface Props {
		result: Omit<FinishedGame<unknown>, 'reviewedAnswers'>;
		elapsedSeconds: number;
		difficulty: GameDifficulty;
		onPlayAgain: () => void;
		/** Reviewed answers */
		children: Snippet;
	}

	let { result, elapsedSeconds, difficulty, onPlayAgain, children }: Props = $props();

	const gradeLabel = $derived(getGameGradeLabel(result.grade));
</script>

<div class="mx-auto flex w-full max-w-3xl flex-col gap-12" data-testid={E2E_TEST_IDS.shell.result}>
	<section aria-labelledby="game-result-title">
		<div class="flex flex-col items-center gap-6 py-4 text-center">
			<div class="flex min-w-0 flex-col items-center gap-2">
				<h2
					id="game-result-title"
					tabindex="-1"
					class="text-sm text-ink-muted outline-none"
					{@attach focusOnMount}
				>
					{m['features.games.shared.result.title']()}
				</h2>

				<div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
					<p class="heading-2 tabular-nums" data-testid={E2E_TEST_IDS.shell.score}>
						{m['features.games.shared.result.score']({
							score: result.score,
							maxScore: result.maxScore
						})}
					</p>
					<Pill tone={GAME_GRADE_TONES[result.grade]}>
						{result.grade === 'NA' ? gradeLabel : `${result.grade} · ${gradeLabel}`}
					</Pill>
				</div>

				<p class="caption tabular-nums">
					{getGameDifficultyLabel(difficulty)} · {formatTime(elapsedSeconds)}
				</p>
			</div>

			<div class="flex flex-wrap items-center justify-center gap-2">
				<Button
					type="OUTLINED"
					variant="TEXT"
					onClick={() => void goto(CHALLENGES_PATH, { replace: true })}
					dataTestId={E2E_TEST_IDS.shell.backToList}
				>
					{m['features.games.shared.back_to_list']()}
				</Button>
				<Button onClick={onPlayAgain} dataTestId={E2E_TEST_IDS.shell.playAgain}>
					<RotateCcw class="size-4 shrink-0" aria-hidden="true" />
					{m['features.games.shared.play_again']()}
				</Button>
			</div>
		</div>
	</section>

	<section
		class="flex flex-col gap-4"
		aria-labelledby="game-reviewed-answers-title"
		data-testid={E2E_TEST_IDS.shell.reviewedAnswers}
	>
		<h2 id="game-reviewed-answers-title" class="heading-6">
			{m['features.games.shared.result.reviewed_answers']()}
		</h2>

		{@render children()}
	</section>
</div>
