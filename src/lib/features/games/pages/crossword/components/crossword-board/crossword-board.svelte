<!--
@component
The playable crossword: current clue, grid, final word, clues and finish button.

On touch screens the current clue sticks to the bottom, right above the on-screen keyboard; with a
mouse it sticks to the top. Every cell keeps clear of it when it scrolls into view.
-->
<script lang="ts">
	import type { CrosswordInstruction, FinishCrosswordGameRequest } from '$games/types';
	import { untrack } from 'svelte';
	import { GameConfirmDialog } from '$games/shared/components/game-confirm-dialog';
	import { CROSSWORD_TEST_IDS } from '$games/testing/crossword.test-ids';
	import { Button } from '$lib/components/buttons/button';
	import * as m from '$lib/paraglide/messages.js';
	import { CrosswordState } from '../../state/crossword-state.svelte';
	import { revealFocusedCell, trackVisibleViewport } from '../../utils/track-visible-viewport';
	import CrosswordClues from './components/crossword-clues.svelte';
	import CrosswordCurrentClue from './components/crossword-current-clue.svelte';
	import CrosswordFinalWord from './components/crossword-final-word.svelte';
	import CrosswordGrid from './components/crossword-grid.svelte';

	interface Props {
		instruction: CrosswordInstruction;
		onFinish: (answers: FinishCrosswordGameRequest['answers']) => void;
	}

	let { instruction, onFinish }: Props = $props();

	// One game per mount: "play again" mounts the board anew.
	const crossword = new CrosswordState(untrack(() => instruction));
	const { words, finalWord } = crossword.layout;

	let isConfirming = $state(false);
	let currentClueHeight = $state(0);
	let boardEl: HTMLElement | undefined = $state();

	const incompleteCount = $derived(crossword.incompleteWords.length);
	const isFinalWordComplete = $derived(crossword.isComplete(finalWord));

	const confirmDescription = $derived.by(() => {
		if (incompleteCount === 0) return m['features.games.crossword.finish_confirm.only_final_word']();

		return [
			m['features.games.crossword.finish_confirm.incomplete_words']({ count: incompleteCount }),
			!isFinalWordComplete && m['features.games.crossword.finish_confirm.incomplete_final_word']()
		]
			.filter(Boolean)
			.join(' ');
	});

	$effect(() => {
		// A longer clue takes more room and could cover the cell that was just scrolled into view.
		if (boardEl && currentClueHeight > 0) revealFocusedCell(boardEl);
	});

	function requestFinish() {
		if (incompleteCount > 0 || !isFinalWordComplete) {
			isConfirming = true;

			return;
		}

		onFinish(crossword.answers);
	}

	function confirmFinish() {
		isConfirming = false;
		onFinish(crossword.answers);
	}
</script>

<div
	bind:this={boardEl}
	class="flex flex-col gap-6"
	style:--current-clue-height="{currentClueHeight}px"
	data-testid={CROSSWORD_TEST_IDS.board}
	{@attach trackVisibleViewport}
>
	<div
		class="sticky bottom-[calc(var(--covered-bottom,0px)+0.5rem)] z-20 order-last pointer-fine:md:top-2 pointer-fine:md:bottom-auto pointer-fine:md:order-first"
		bind:clientHeight={currentClueHeight}
	>
		<CrosswordCurrentClue {crossword} />
	</div>

	<!-- The clues move below the grid when the two do not fit next to each other. -->
	<div class="flex flex-wrap items-start gap-6">
		<div class="flex max-w-full min-w-[min(100%,20rem)] flex-col gap-6">
			<CrosswordGrid {crossword} />
			<!-- Takes the width of the grid instead of widening the column. -->
			<div class="w-0 min-w-full">
				<CrosswordFinalWord {crossword} />
			</div>
		</div>

		<CrosswordClues {crossword} class="min-w-[min(100%,18rem)] flex-1" />
	</div>

	<div class="flex flex-wrap items-center gap-x-4 gap-y-3">
		<Button class="max-sm:w-full" onClick={requestFinish} dataTestId={CROSSWORD_TEST_IDS.finish}>
			{m['features.games.crossword.finish']()}
		</Button>
		<p
			class="text-sm text-ink-muted tabular-nums max-sm:order-first"
			data-testid={CROSSWORD_TEST_IDS.progress}
		>
			{m['features.games.crossword.complete_words']({
				count: words.length - incompleteCount,
				total: words.length
			})}
		</p>
	</div>
</div>

<GameConfirmDialog
	open={isConfirming}
	title={m['features.games.crossword.finish_confirm.title']()}
	description={confirmDescription}
	confirmLabel={m['features.games.crossword.finish_confirm.confirm']()}
	onStay={() => (isConfirming = false)}
	onConfirm={confirmFinish}
	testIds={{
		dialog: CROSSWORD_TEST_IDS.finishDialog,
		stay: CROSSWORD_TEST_IDS.finishStay,
		confirm: CROSSWORD_TEST_IDS.finishConfirm
	}}
/>
