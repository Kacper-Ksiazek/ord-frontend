import {
	REAL_SHAPE_CROSSWORD,
	SMALL_CROSSWORD,
	SMALL_CROSSWORD_ANSWERS
} from '$games/testing/storybook/crossword.fixtures';
import { describe, expect, it } from 'vitest';
import type { CrosswordGridCell, CrosswordWord } from '../utils/build-crossword-layout';
import { CrosswordState } from './crossword-state.svelte';

/** Words: w0 = 1 across, w1 = 2 down, w2 = 4 across, w3 = 3 down. See the drawing at the fixture. */
function setup(instruction = SMALL_CROSSWORD) {
	const crossword = new CrosswordState(instruction);
	const getWord = (id: string) =>
		crossword.layout.words.find((word) => word.id === id) as CrosswordWord;

	return {
		crossword,
		getWord,
		select: (id: string) => crossword.selectWord(getWord(id)),
		press: (x: number, y: number) =>
			crossword.selectCell(crossword.layout.rows[y][x] as CrosswordGridCell),
		type: (text: string) => [...text].forEach((character) => crossword.type(character)),
		read: (id: string) =>
			getWord(id)
				.cells.map((cell) => crossword.getLetter(cell) || '_')
				.join(''),
		cursor: () => [crossword.activeWord.id, crossword.activeIndex]
	};
}

describe('CrosswordState', () => {
	describe('typing', () => {
		it('should fill the word and stop at its last cell', () => {
			const { type, read, cursor } = setup();

			type('hover');

			expect(read('w0')).toBe('hover');
			expect(cursor()).toEqual(['w0', 4]);
		});

		it('should accept a word with or without its given letters', () => {
			const { type, read } = setup();

			type('hr');

			expect(read('w0')).toBe('hover');
		});

		it('should accept a phrase with or without its space and hyphen', () => {
			const { select, type, read } = setup();

			select('w2');
			type('go through');
			select('w1');
			type('reenter');

			expect(read('w2')).toBe('go through');
			expect(read('w1')).toBe('re-enter');
		});

		it('should share a letter with the crossing word', () => {
			const { type, read } = setup();

			type('hover');

			expect(read('w1')).toBe('r_-_____');
		});

		it('should replace a wrong letter and keep accents and case', () => {
			const { select, type, read } = setup();

			select('w3');
			type('Touchx');
			select('w3');
			type('Ą');

			expect(read('w3')).toBe('Ąouché');
		});

		it('should not change a given letter', () => {
			const { crossword, press, type, read, cursor } = setup();

			press(3, 0);
			expect(crossword.activeCell.given).toBe('e');
			type('x');

			expect(read('w0')).toBe('_ovex');
			expect(cursor()).toEqual(['w0', 4]);
		});

		it('should ignore a space on a letter cell', () => {
			const { type, read, cursor } = setup();

			type(' ');

			expect(read('w0')).toBe('_ove_');
			expect(cursor()).toEqual(['w0', 0]);
		});
	});

	describe('backspace', () => {
		it('should clear the active cell first and then go back over given letters', () => {
			const { crossword, type, read, cursor } = setup();

			type('hover');
			crossword.backspace();

			expect(read('w0')).toBe('hove_');
			expect(cursor()).toEqual(['w0', 4]);

			crossword.backspace();

			expect(read('w0')).toBe('_ove_');
			expect(cursor()).toEqual(['w0', 0]);
		});

		it('should do nothing at the start of a word', () => {
			const { crossword, cursor } = setup();

			crossword.backspace();

			expect(cursor()).toEqual(['w0', 0]);
		});
	});

	describe('selecting', () => {
		it('should keep the current word when one of its crossings is pressed', () => {
			const { press, cursor } = setup();

			press(4, 0);

			expect(cursor()).toEqual(['w0', 4]);
		});

		it('should switch direction and back when the crossing is pressed again', () => {
			const { crossword, press, cursor } = setup();

			press(4, 0);
			crossword.toggleDirection();
			expect(cursor()).toEqual(['w1', 0]);

			crossword.toggleDirection();
			expect(cursor()).toEqual(['w0', 4]);
		});

		it('should prefer the current direction in another word', () => {
			const { press, select, cursor } = setup();

			press(8, 5);
			expect(cursor()).toEqual(['w2', 7]);

			select('w1');
			press(8, 5);
			expect(cursor()).toEqual(['w3', 2]);
		});

		it('should start a word at its first cell, also when a crossing has filled it', () => {
			const { select, type, read, cursor } = setup();

			type('hover');
			select('w1');
			expect(cursor()).toEqual(['w1', 0]);
			type('re-enter');

			expect(read('w1')).toBe('re-enter');
		});
	});

	describe('arrow keys', () => {
		it('should move along the word', () => {
			const { crossword, cursor } = setup();

			crossword.move('ArrowRight');
			crossword.move('ArrowRight');
			crossword.move('ArrowLeft');

			expect(cursor()).toEqual(['w0', 1]);
		});

		it('should turn at a crossing before moving', () => {
			const { crossword, press, cursor } = setup();

			press(4, 0);
			crossword.move('ArrowDown');
			expect(cursor()).toEqual(['w1', 0]);

			crossword.move('ArrowDown');
			expect(cursor()).toEqual(['w1', 1]);
		});

		it('should jump over gaps to the next cell in that direction', () => {
			const { crossword, press, cursor } = setup();

			press(4, 3);
			expect(cursor()).toEqual(['w1', 3]);
			crossword.move('ArrowRight');

			expect(cursor()).toEqual(['w3', 0]);
		});

		it('should stay when there is no cell in that direction', () => {
			const { crossword, cursor } = setup();

			crossword.move('ArrowUp');
			crossword.move('ArrowLeft');

			expect(cursor()).toEqual(['w0', 0]);
		});

		it('should jump to both ends of the word', () => {
			const { crossword, cursor } = setup();

			crossword.moveToWordEnd();
			expect(cursor()).toEqual(['w0', 4]);

			crossword.moveToWordStart();
			expect(cursor()).toEqual(['w0', 0]);
		});
	});

	describe('moving between words', () => {
		it('should visit across, down and the final word, then report the end', () => {
			const { crossword } = setup();
			const visited = [crossword.activeWord.id];

			while (crossword.selectNextWord()) visited.push(crossword.activeWord.id);

			expect(visited).toEqual(['w0', 'w2', 'w1', 'w3', 'final-word']);
			expect(crossword.activeWord.id).toBe('final-word');
		});

		it('should report the start when going back from the first word', () => {
			const { crossword, cursor } = setup();

			expect(crossword.selectPreviousWord()).toBe(false);
			expect(cursor()).toEqual(['w0', 0]);
		});
	});

	describe('final word', () => {
		it('should fill itself from the grid and fill the grid back', () => {
			const { crossword, type, read } = setup();
			const { finalWord } = crossword.layout;

			type('hover');
			expect(finalWord.cells.map((cell) => crossword.getLetter(cell))).toEqual(['', '', 'h', '']);

			crossword.selectFinalWordLetter(0);
			type('ec');

			expect(read('w1')).toBe('re-_____');
			expect(read('w3')).toBe('___c_é');
		});

		it('should only move sideways', () => {
			const { crossword, cursor } = setup();

			crossword.selectFinalWordLetter(1);
			crossword.move('ArrowDown');
			crossword.toggleDirection();
			expect(cursor()).toEqual(['final-word', 1]);

			crossword.move('ArrowRight');
			expect(cursor()).toEqual(['final-word', 2]);
		});
	});

	describe('answers', () => {
		it('should leave incomplete words out and send an empty final word', () => {
			const { crossword, select, type } = setup();

			type('hover');
			select('w2');
			type('go throug');

			expect(crossword.answers).toEqual({
				finalWord: '',
				questions: [{ id: 'w0', answer: 'hover' }]
			});
			expect(crossword.incompleteWords.map((word) => word.id)).toEqual(['w2', 'w1', 'w3']);
		});

		it('should send complete words with their spaces, hyphens and accents', () => {
			const { crossword, select, type } = setup();

			for (const [id, answer] of Object.entries(SMALL_CROSSWORD_ANSWERS)) {
				select(id);
				type(answer);
			}

			expect(crossword.incompleteWords).toEqual([]);
			expect(crossword.answers.finalWord).toBe('echo');
			expect(
				Object.fromEntries(crossword.answers.questions.map(({ id, answer }) => [id, answer]))
			).toEqual(SMALL_CROSSWORD_ANSWERS);
		});
	});

	describe('shapes of real generated games', () => {
		it('should skip several spaces and hyphens and send them at their index', () => {
			const { crossword, select, type } = setup(REAL_SHAPE_CROSSWORD);

			type('uptodate');
			select('w1');
			type('unita');

			expect(crossword.answers.questions).toEqual([
				{ id: 'w0', answer: 'up-to-date' },
				{ id: 'w1', answer: 'unit a' }
			]);
		});

		it('should lock a crossing that only one of the words reveals', () => {
			const { crossword, type, read } = setup(REAL_SHAPE_CROSSWORD);

			expect(crossword.activeCell.given).toBe('u');
			type('x');

			expect(read('w0')).toBe('ux-__-____');
		});

		it('should fill two final letters from one cell and need the remaining one', () => {
			const { crossword, type } = setup(REAL_SHAPE_CROSSWORD);
			const { finalWord } = crossword.layout;

			type('up-to');

			expect(finalWord.cells.map((cell) => crossword.getLetter(cell))).toEqual([
				'T',
				'o',
				'',
				' ',
				'o'
			]);
			expect(crossword.answers.finalWord).toBe('');
		});

		it('should accept a revealed capital typed in lower case', () => {
			const { crossword, type } = setup(REAL_SHAPE_CROSSWORD);

			crossword.selectFinalWordLetter(0);
			type('top');

			expect(crossword.answers.finalWord).toBe('Top o');
		});

		it('should leave a fully revealed final word out of the Tab order and still send it', () => {
			const { crossword } = setup({ ...REAL_SHAPE_CROSSWORD, answer: 'A RAY OF HOPE' });

			while (crossword.selectNextWord());

			expect(crossword.activeWord.id).toBe('w1');
			expect(crossword.hasHiddenFinalLetters).toBe(false);
			expect(crossword.answers.finalWord).toBe('A RAY OF HOPE');
		});
	});
});
