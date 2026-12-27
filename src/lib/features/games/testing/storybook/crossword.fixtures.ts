import type { CrosswordInstruction, CrosswordQuestion, FinishedCrosswordGame } from '$games/types';

interface PlacedWord {
	/** Masked like in the API: hidden letters are `*` */
	word: string;
	clue: string;
	x: number;
	y: number;
	direction: CrosswordQuestion['position']['direction'];
	/** Pairs of [index in word, index in the final word] */
	final?: [number, number][];
}

/** Builds the API's verbose instruction; word ids are `w0`, `w1`, ... in the given order. */
export function createCrosswordInstruction(
	answer: string,
	answerExplanation: string,
	placedWords: PlacedWord[]
): CrosswordInstruction {
	const questions = placedWords.map(
		({ word, clue, x, y, direction, final }, index): CrosswordQuestion => {
			const offset = word.length - 1;
			const end = direction === 'HORIZONTAL' ? { x: x + offset, y } : { x, y: y + offset };

			return {
				id: `w${index}`,
				word,
				clue,
				lettersInAnswer: (final ?? []).map(([indexInWord, indexInPassword]) => ({
					indexInWord,
					indexInPassword
				})),
				position: { coordinates: { start: { x, y }, end }, direction }
			};
		}
	);
	const ends = questions.map(({ position }) => position.coordinates.end);
	const width = Math.max(...ends.map((end) => end.x)) + 1;
	const height = Math.max(...ends.map((end) => end.y)) + 1;
	const board: (string | null)[][] = Array.from({ length: height }, () =>
		Array.from({ length: width }, () => null)
	);

	for (const { word, x, y, direction } of placedWords) {
		[...word].forEach((letter, index) => {
			if (direction === 'HORIZONTAL') board[y][x + index] = letter;
			else board[y + index][x] = letter;
		});
	}

	return { answer, answerExplanation, board, questions };
}

/**
 * ```
 * hover......
 * ....e......
 * ....-......
 * ....e...t..
 * ....n...o..
 * .go through
 * ....e...c..
 * ....r...h..
 * ........é..
 * ```
 */
export const SMALL_CROSSWORD = createCrosswordInstruction(
	'****',
	'A sound that comes back to you.',
	[
		{
			word: '*ove*',
			clue: 'To stay in one place in the air.',
			x: 0,
			y: 0,
			direction: 'HORIZONTAL',
			final: [[0, 2]]
		},
		{
			word: '**-*****',
			clue: 'To go into a place again.',
			x: 4,
			y: 0,
			direction: 'VERTICAL',
			final: [[1, 0]]
		},
		{
			word: '** *******',
			clue: 'To experience something difficult.',
			x: 1,
			y: 5,
			direction: 'HORIZONTAL',
			final: [[1, 3]]
		},
		{
			word: '*****é',
			clue: 'What you say when somebody makes a good point against you.',
			x: 8,
			y: 3,
			direction: 'VERTICAL',
			final: [[3, 1]]
		}
	]
);

/** Expected answers of `SMALL_CROSSWORD` by word id. */
export const SMALL_CROSSWORD_ANSWERS = {
	w0: 'hover',
	w1: 're-enter',
	w2: 'go through',
	w3: 'touché'
} as const;

/** A generated crossword at its usual size: 24 columns, long phrases, words without a gap between. */
export const LARGE_CROSSWORD = createCrosswordInstruction(
	'********g * *k***',
	'Developing an ability to do something well, often through practice.',
	[
		{
			word: '*****d *****',
			clue: 'A general movement in which something increases over time.',
			x: 0,
			y: 4,
			direction: 'HORIZONTAL',
			final: [[8, 5]]
		},
		{
			word: '********** ******',
			clue: 'A place that teaches the practical skills of a trade.',
			x: 7,
			y: 0,
			direction: 'VERTICAL',
			final: [
				[11, 2],
				[7, 7],
				[12, 12]
			]
		},
		{
			word: '**l**b**',
			clue: 'So obvious that it can almost be touched.',
			x: 5,
			y: 9,
			direction: 'HORIZONTAL',
			final: [
				[1, 10],
				[2, 15]
			]
		},
		{
			word: 'b**hi**',
			clue: 'A home for insects that make honey.',
			x: 10,
			y: 9,
			direction: 'VERTICAL',
			final: [[4, 14]]
		},
		{
			word: 'w***-**-**',
			clue: 'Having a lot of money.',
			x: 9,
			y: 10,
			direction: 'HORIZONTAL',
			final: [[3, 16]]
		},
		{
			word: 'c*a******',
			clue: 'A plant with small white flowers, often used for tea.',
			x: 15,
			y: 6,
			direction: 'VERTICAL',
			final: [[4, 1]]
		},
		{
			word: '*****t',
			clue: 'Although; even if.',
			x: 15,
			y: 8,
			direction: 'HORIZONTAL',
			final: [
				[3, 4],
				[4, 6]
			]
		},
		{
			word: '********',
			clue: 'Reduces the amount of something until little is left.',
			x: 18,
			y: 2,
			direction: 'VERTICAL',
			final: [[5, 3]]
		},
		{
			word: '***-***-**f*',
			clue: 'Said or done without preparation.',
			x: 12,
			y: 3,
			direction: 'HORIZONTAL',
			final: [[11, 0]]
		}
	]
);

export const SMALL_CROSSWORD_REVIEW: FinishedCrosswordGame['reviewedAnswers'] = {
	finalWord: { expectedAnswer: 'echo', userAnswer: 'echo', score: 'CORRECT' },
	questions: [
		{ id: 'w0', expectedAnswer: 'hover', userAnswer: 'hover', score: 'CORRECT' },
		{ id: 'w1', expectedAnswer: 're-enter', userAnswer: 're-entar', score: 'HALF_CORRECT' },
		{ id: 'w2', expectedAnswer: 'go through', userAnswer: 'go tkroagk', score: 'INCORRECT' },
		{ id: 'w3', expectedAnswer: 'touché', userAnswer: null, score: 'INCORRECT' }
	]
};

/**
 * Shapes taken from real generated games: several spaces and hyphens in one word, `lettersInAnswer`
 * that is `null`, one grid letter used twice in a final word with a capital, and a crossing that
 * only one of its two words reveals.
 *
 * ```
 * up-to-date
 * n.........
 * i.........
 * t.........
 * (space)
 * a.........
 * ```
 */
export const REAL_SHAPE_CROSSWORD: CrosswordInstruction = (() => {
	const instruction = createCrosswordInstruction('T** *', 'Trimmed from a generated game.', [
		{
			word: '**-**-****',
			clue: 'Modern.',
			x: 0,
			y: 0,
			direction: 'HORIZONTAL',
			final: [
				[4, 1],
				[4, 4]
			]
		},
		{
			word: 'u*** *',
			clue: 'One part of a course, and its letter.',
			x: 0,
			y: 0,
			direction: 'VERTICAL'
		}
	]);

	return {
		...instruction,
		questions: instruction.questions.map((question, index) =>
			index === 1 ? { ...question, lettersInAnswer: null } : question
		)
	};
})();
