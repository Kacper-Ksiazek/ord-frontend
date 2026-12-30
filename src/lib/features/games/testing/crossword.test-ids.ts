/** E2E test IDs of the crossword game only. */
export const CROSSWORD_TEST_IDS = {
	board: 'crossword-board',
	/** `x` and `y` count from 0, as in the API. */
	cell: (x: number, y: number) => `crossword-cell-${x}-${y}`,
	finalWordCell: (index: number) => `crossword-final-word-cell-${index}`,
	currentClue: 'crossword-current-clue',
	clue: (wordId: string) => `crossword-clue-${wordId}`,
	nextClue: 'crossword-next-clue',
	previousClue: 'crossword-previous-clue',
	progress: 'crossword-progress',
	finish: 'crossword-finish',
	finishDialog: 'crossword-finish-dialog',
	finishStay: 'crossword-finish-stay',
	finishConfirm: 'crossword-finish-confirm',
	reviewedWord: (wordId: string) => `crossword-reviewed-word-${wordId}`
} as const;
