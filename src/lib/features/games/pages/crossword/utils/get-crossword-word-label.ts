import * as m from '$lib/paraglide/messages.js';
import type { CrosswordWord } from './build-crossword-layout';

/** "3 across", "5 down" or "Final word". */
export function getCrosswordWordLabel({ placement }: CrosswordWord): string {
	if (!placement) return m['features.games.crossword.final_word']();

	const { number, direction } = placement;

	return direction === 'HORIZONTAL'
		? m['features.games.crossword.word_across']({ number })
		: m['features.games.crossword.word_down']({ number });
}
