import type { CrosswordInstruction, FinishCrosswordGameRequest } from '$games/types';
import {
	buildCrosswordLayout,
	type CrosswordCell,
	type CrosswordDirection,
	type CrosswordGridCell,
	type CrosswordLayout,
	type CrosswordWord
} from '../utils/build-crossword-layout';

export type CrosswordArrow = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown';

const ARROW_STEPS: Record<CrosswordArrow, { x: number; y: number }> = {
	ArrowLeft: { x: -1, y: 0 },
	ArrowRight: { x: 1, y: 0 },
	ArrowUp: { x: 0, y: -1 },
	ArrowDown: { x: 0, y: 1 }
};

/**
 * Letters and cursor of one crossword. The cursor is a position in a word, so the final word works
 * like any other: its letters are the marked grid cells, and filling either fills both.
 */
export class CrosswordState {
	readonly layout: CrosswordLayout;
	/** Tab order: across, down, and the final word unless the API has already revealed all of it. */
	readonly #tabOrder: CrosswordWord[];

	/** Letters typed by the player, by cell id. */
	#letters = $state<Record<string, string>>({});
	activeWord = $state.raw() as CrosswordWord;
	activeIndex = $state(0);
	/** The keyboard is in the crossword, so the active cell takes the browser focus. */
	hasFocus = $state(false);

	constructor(instruction: CrosswordInstruction) {
		this.layout = buildCrosswordLayout(instruction);
		this.#tabOrder = [
			...this.layout.words,
			...(this.hasHiddenFinalLetters ? [this.layout.finalWord] : [])
		];
		this.selectWord(this.#tabOrder[0]);
	}

	get activeCell(): CrosswordCell {
		return this.activeWord.cells[this.activeIndex];
	}

	get hasHiddenFinalLetters(): boolean {
		return this.layout.finalWord.cells.some((cell) => cell.given === null);
	}

	get incompleteWords(): CrosswordWord[] {
		return this.layout.words.filter((word) => !this.isComplete(word));
	}

	/** Incomplete words are left out: the API rejects empty answers and scores missing ones as wrong. */
	get answers(): FinishCrosswordGameRequest['answers'] {
		const { words, finalWord } = this.layout;

		return {
			finalWord: this.isComplete(finalWord) ? this.#read(finalWord) : '',
			questions: words
				.filter((word) => this.isComplete(word))
				.map((word) => ({ id: word.id, answer: this.#read(word) }))
		};
	}

	getLetter(cell: CrosswordCell): string {
		return cell.given ?? this.#letters[cell.id] ?? '';
	}

	isComplete(word: CrosswordWord): boolean {
		return word.cells.every((cell) => this.getLetter(cell) !== '');
	}

	/** Starts at the first cell, also when a crossing has filled it: people type the whole word. */
	selectWord(word: CrosswordWord) {
		this.activeWord = word;
		this.activeIndex = 0;
	}

	/** Keeps the current word, or at least its direction, when the cell allows it. */
	selectCell(cell: CrosswordGridCell, preferred = this.activeWord.placement?.direction) {
		const word = cell.words.includes(this.activeWord)
			? this.activeWord
			: (findWord(cell, preferred) ?? cell.words[0]);

		this.#moveTo(word, cell);
	}

	selectFinalWordLetter(index: number) {
		this.activeWord = this.layout.finalWord;
		this.activeIndex = index;
	}

	/** Switches to the crossing word. */
	toggleDirection() {
		const cell = this.#activeGridCell;

		if (!cell) return;

		const next = (cell.words.indexOf(this.activeWord) + 1) % cell.words.length;

		this.#moveTo(cell.words[next], cell);
	}

	/** @returns `false` when there is no further word, so Tab can leave the crossword. */
	selectNextWord(): boolean {
		return this.#selectWordAt(this.#tabOrder.indexOf(this.activeWord) + 1);
	}

	/** @returns `false` when there is no earlier word, so Shift+Tab can leave the crossword. */
	selectPreviousWord(): boolean {
		return this.#selectWordAt(this.#tabOrder.indexOf(this.activeWord) - 1);
	}

	/**
	 * Fills the active cell and moves on. On a given character the player may type it or skip it:
	 * "go through" can be entered with or without its space.
	 */
	type(character: string) {
		const { cells } = this.activeWord;
		const { given } = this.activeCell;

		if (given !== null && isSameCharacter(given, character)) {
			this.#moveWithinWord(1);

			return;
		}

		if (/\s/.test(character)) return;

		const target = cells.findIndex((cell, index) => index >= this.activeIndex && !cell.given);

		if (target === -1) return;

		this.#letters[cells[target].id] = character;
		this.activeIndex = target;
		this.#moveWithinWord(1);
	}

	/** Clears the active cell; when it is already empty, goes back to the previous one and clears it. */
	backspace() {
		const { cells } = this.activeWord;

		if (this.clear()) return;

		const previous = cells.findLastIndex((cell, index) => index < this.activeIndex && !cell.given);

		if (previous === -1) return;

		this.activeIndex = previous;
		this.clear();
	}

	/** @returns whether there was a typed letter to clear */
	clear(): boolean {
		const { id } = this.activeCell;
		const hadLetter = Boolean(this.#letters[id]);

		this.#letters[id] = '';

		return hadLetter;
	}

	moveToWordStart() {
		this.activeIndex = 0;
	}

	moveToWordEnd() {
		this.activeIndex = this.activeWord.cells.length - 1;
	}

	/** Turns at a crossing first, then moves to the next cell in that direction, over gaps if needed. */
	move(arrow: CrosswordArrow) {
		const step = ARROW_STEPS[arrow];
		const cell = this.#activeGridCell;

		if (!cell) {
			this.#moveWithinWord(step.x);

			return;
		}

		const direction: CrosswordDirection = step.x === 0 ? 'VERTICAL' : 'HORIZONTAL';
		const crossingWord = findWord(cell, direction);

		if (crossingWord && this.activeWord.placement?.direction !== direction) {
			this.#moveTo(crossingWord, cell);

			return;
		}

		const { rows } = this.layout;
		let { x, y } = cell;

		do {
			x += step.x;
			y += step.y;
		} while (rows[y]?.[x] === null);

		const target = rows[y]?.[x];

		if (target) this.selectCell(target, direction);
	}

	/** `null` in the final word: it is not on the grid, so arrows and crossings do not apply. */
	get #activeGridCell(): CrosswordGridCell | null {
		return this.activeWord.placement ? (this.activeCell as CrosswordGridCell) : null;
	}

	#moveTo(word: CrosswordWord, cell: CrosswordCell) {
		this.activeWord = word;
		this.activeIndex = word.cells.indexOf(cell);
	}

	#moveWithinWord(offset: number) {
		const last = this.activeWord.cells.length - 1;

		this.activeIndex = Math.min(Math.max(this.activeIndex + offset, 0), last);
	}

	#selectWordAt(position: number): boolean {
		const word = this.#tabOrder[position];

		if (word) this.selectWord(word);

		return Boolean(word);
	}

	#read(word: CrosswordWord): string {
		return word.cells.map((cell) => this.getLetter(cell)).join('');
	}
}

function findWord(cell: CrosswordGridCell, direction?: CrosswordDirection) {
	return cell.words.find((word) => word.placement?.direction === direction);
}

function isSameCharacter(a: string, b: string): boolean {
	const normalize = (character: string) =>
		character.toLowerCase().replace('’', "'").replace(/\s/, ' ');

	return normalize(a) === normalize(b);
}
