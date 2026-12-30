import type { CrosswordQuestion } from '$games/types';

export type CrosswordDirection = CrosswordQuestion['position']['direction'];

/** One letter. Crossing words, and the final word, hold the same object. */
export interface CrosswordCell {
	id: string;
	/** A character the API shows from the start: a revealed letter, a space, a hyphen, an apostrophe. */
	given: string | null;
}

export interface CrosswordWord {
	id: string;
	/** `null` only for the final word, which is not on the grid. */
	placement: { number: number; direction: CrosswordDirection } | null;
	/** The clue, or the explanation of the final word. */
	clue: string;
	/** Letters per part, as in printed crosswords: `2, 7` for "go through", `4-2-2` for "well-to-do". */
	lengths: string;
	cells: CrosswordCell[];
}

export interface CrosswordGridCell extends CrosswordCell {
	x: number;
	y: number;
	/** Set on the first cell of a word. */
	number: number | null;
	/** Words through this cell; more than one at a crossing. */
	words: CrosswordWord[];
	isInFinalWord: boolean;
	/** The neighbour belongs to other words only: the API places words side by side without a gap. */
	hasWallLeft: boolean;
	hasWallAbove: boolean;
}

export interface CrosswordLayout {
	/** Rows of the grid, `null` where there is no letter. */
	rows: (CrosswordGridCell | null)[][];
	/** Across words, then down words, each by number. */
	words: CrosswordWord[];
	finalWord: CrosswordWord;
}
