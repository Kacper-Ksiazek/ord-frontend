/** E2E test IDs shared by all games. Ids of one game live in `<game>.test-ids.ts` next to this file. */
export const E2E_TEST_IDS = {
	challenges: {
		page: 'challenges-page',
		heading: 'challenges-heading',
		difficulty: (difficulty: string) => `challenges-difficulty-${difficulty}`,
		start: (type: string) => `challenges-start-${type}`
	},
	shell: {
		page: 'game-page',
		heading: 'game-heading',
		loading: 'game-loading',
		timer: 'game-timer',
		leave: 'game-leave',
		leaveDialog: 'game-leave-dialog',
		leaveConfirm: 'game-leave-confirm',
		leaveStay: 'game-leave-stay',
		startError: 'game-start-error',
		notEnoughWords: 'game-not-enough-words',
		gone: 'game-gone',
		finishError: 'game-finish-error',
		play: 'game-play',
		result: 'game-result',
		score: 'game-result-score',
		reviewedAnswers: 'game-reviewed-answers',
		playAgain: 'game-play-again',
		backToList: 'game-back-to-list'
	}
} as const;
