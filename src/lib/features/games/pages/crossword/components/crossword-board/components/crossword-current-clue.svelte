<script lang="ts">
	import type { CrosswordState } from '../../../state/crossword-state.svelte';
	import { ChevronLeft, ChevronRight } from 'lucide-svelte';
	import { CROSSWORD_TEST_IDS } from '$games/testing/crossword.test-ids';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import * as m from '$lib/paraglide/messages.js';
	import { getCrosswordWordLabel } from '../../../utils/get-crossword-word-label';

	interface Props {
		crossword: CrosswordState;
	}

	let { crossword }: Props = $props();

	function goTo(select: () => boolean) {
		select();
		crossword.hasFocus = true;
	}
</script>

<section
	class="flex items-center gap-2 rounded-control border border-line bg-surface p-2 shadow-raised"
	aria-label={m['features.games.crossword.current_clue']()}
>
	<IconButton
		icon={ChevronLeft}
		type="OUTLINED"
		variant="TEXT"
		ariaLabel={m['features.games.crossword.previous_clue']()}
		onClick={() => goTo(() => crossword.selectPreviousWord())}
		dataTestId={CROSSWORD_TEST_IDS.previousClue}
	/>

	<p
		class="min-w-0 flex-1 text-sm leading-snug text-ink"
		aria-live="polite"
		data-testid={CROSSWORD_TEST_IDS.currentClue}
	>
		<strong class="font-semibold">{getCrosswordWordLabel(crossword.activeWord)}</strong>
		{crossword.activeWord.clue}
		<span class="text-ink-muted tabular-nums">({crossword.activeWord.lengths})</span>
	</p>

	<IconButton
		icon={ChevronRight}
		type="OUTLINED"
		variant="TEXT"
		ariaLabel={m['features.games.crossword.next_clue']()}
		onClick={() => goTo(() => crossword.selectNextWord())}
		dataTestId={CROSSWORD_TEST_IDS.nextClue}
	/>
</section>
