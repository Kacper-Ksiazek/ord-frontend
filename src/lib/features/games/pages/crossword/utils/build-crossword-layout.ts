import type { CrosswordInstruction, CrosswordQuestion } from '$games/types';
import type {
	CrosswordCell,
	CrosswordGridCell,
	CrosswordLayout,
	CrosswordWord
} from './build-crossword-layout.types';

export type {
	CrosswordCell,
	CrosswordDirection,
	CrosswordGridCell,
	CrosswordLayout,
	CrosswordWord
} from './build-crossword-layout.types';

export const FINAL_WORD_ID = 'final-word';

const HIDDEN_LETTER = '*';

/**
 * Turns the API's masked words into cells that words share. Built from the words and not from
 * `instruction.board`: at a crossing the board can hide a letter that one of the two words shows.
 */
export function buildCrosswordLayout(instruction: CrosswordInstruction): CrosswordLayout {
	const cells = new Map<string, CrosswordGridCell>();

	const words = instruction.questions.map((question) => {
		const word: CrosswordWord = {
			id: question.id,
			placement: { number: 0, direction: question.position.direction },
			clue: question.clue,
			lengths: describeLengths(question.word),
			cells: []
		};

		word.cells = [...question.word].map((letter, index) => {
			const { x, y } = getLetterPosition(question, index);
			const id = `${x},${y}`;
			const cell = cells.get(id) ?? {
				id,
				x,
				y,
				given: null,
				number: null,
				words: [],
				isInFinalWord: false,
				hasWallLeft: false,
				hasWallAbove: false
			};

			cell.given ??= toGiven(letter);
			cell.words.push(word);
			cells.set(id, cell);

			return cell;
		});

		return word;
	});

	const rows = instruction.board.map((row, y) => row.map((_, x) => cells.get(`${x},${y}`) ?? null));

	numberWords(rows);
	addWalls(rows);

	return {
		rows,
		words: words.sort(compareWords),
		finalWord: buildFinalWord(instruction, cells)
	};
}

function buildFinalWord(
	instruction: CrosswordInstruction,
	cells: Map<string, CrosswordGridCell>
): CrosswordWord {
	const sources = new Map<number, CrosswordGridCell>();

	for (const question of instruction.questions) {
		for (const { indexInWord, indexInPassword } of question.lettersInAnswer ?? []) {
			const { x, y } = getLetterPosition(question, indexInWord);
			const cell = cells.get(`${x},${y}`);

			if (cell) sources.set(indexInPassword, cell);
		}
	}

	return {
		id: FINAL_WORD_ID,
		placement: null,
		clue: instruction.answerExplanation,
		lengths: describeLengths(instruction.answer),
		cells: [...instruction.answer].map((letter, index): CrosswordCell => {
			const given = toGiven(letter);
			const source = given === null ? sources.get(index) : undefined;

			if (!source) return { id: `${FINAL_WORD_ID}:${index}`, given };

			source.isInFinalWord = true;

			return source;
		})
	};
}

/** Standard numbering: left to right, top to bottom, one number for all words that start in a cell. */
function numberWords(rows: CrosswordLayout['rows']) {
	let number = 0;

	for (const cell of rows.flat()) {
		const startingWords = cell?.words.filter((word) => word.cells[0] === cell) ?? [];

		if (!cell || startingWords.length === 0) continue;

		number += 1;
		cell.number = number;

		for (const word of startingWords) {
			if (word.placement) word.placement.number = number;
		}
	}
}

function addWalls(rows: CrosswordLayout['rows']) {
	const isSeparate = (cell: CrosswordGridCell, neighbour: CrosswordGridCell | null | undefined) =>
		Boolean(neighbour) && !cell.words.some((word) => neighbour?.words.includes(word));

	for (const cell of rows.flat()) {
		if (!cell) continue;

		cell.hasWallLeft = isSeparate(cell, rows[cell.y][cell.x - 1]);
		cell.hasWallAbove = isSeparate(cell, rows[cell.y - 1]?.[cell.x]);
	}
}

function getLetterPosition({ position }: CrosswordQuestion, index: number) {
	const { x, y } = position.coordinates.start;

	return position.direction === 'HORIZONTAL' ? { x: x + index, y } : { x, y: y + index };
}

function toGiven(letter: string): string | null {
	return letter === HIDDEN_LETTER ? null : letter;
}

function describeLengths(maskedWord: string): string {
	return maskedWord
		.replace(/[?!.,…]/g, '')
		.replace(/[^\s'’_-]+/g, (part) => String(part.length))
		.replace(/\s+/g, ', ');
}

function compareWords(a: CrosswordWord, b: CrosswordWord): number {
	if (!a.placement || !b.placement) return 0;

	if (a.placement.direction !== b.placement.direction) {
		return a.placement.direction === 'HORIZONTAL' ? -1 : 1;
	}

	return a.placement.number - b.placement.number;
}
