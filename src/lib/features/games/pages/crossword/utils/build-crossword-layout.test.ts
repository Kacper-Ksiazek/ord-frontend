import {
	createCrosswordInstruction,
	LARGE_CROSSWORD,
	SMALL_CROSSWORD
} from '$games/testing/storybook/crossword.fixtures';
import { describe, expect, it } from 'vitest';
import {
	buildCrosswordLayout,
	type CrosswordGridCell,
	type CrosswordWord
} from './build-crossword-layout';

function setup(instruction = SMALL_CROSSWORD) {
	const layout = buildCrosswordLayout(instruction);
	const getWord = (id: string) => layout.words.find((word) => word.id === id) as CrosswordWord;
	const getCell = (x: number, y: number) => layout.rows[y][x] as CrosswordGridCell;

	return { layout, getWord, getCell };
}

describe('buildCrosswordLayout', () => {
	describe('positive path', () => {
		it('should place every letter and keep null where there is none', () => {
			const { layout, getCell } = setup();

			expect(layout.rows).toHaveLength(9);
			expect(layout.rows[1].map((cell) => cell !== null)).toEqual(
				Array.from({ length: 11 }, (_, x) => x === 4)
			);
			expect(getCell(1, 0).given).toBe('o');
			expect(getCell(0, 0).given).toBeNull();
		});

		it('should share one cell between crossing words', () => {
			const { getWord, getCell } = setup();

			expect(getWord('w0').cells[4]).toBe(getWord('w1').cells[0]);
			expect(getCell(4, 0).words.map((word) => word.id)).toEqual(['w0', 'w1']);
		});

		it('should number starting cells row by row and list across before down', () => {
			const { layout } = setup();

			expect(layout.words.map(({ id, placement }) => [id, placement])).toEqual([
				['w0', { number: 1, direction: 'HORIZONTAL' }],
				['w2', { number: 4, direction: 'HORIZONTAL' }],
				['w1', { number: 2, direction: 'VERTICAL' }],
				['w3', { number: 3, direction: 'VERTICAL' }]
			]);
		});

		it('should build the final word from the grid cells of its letters', () => {
			const { layout, getCell } = setup();

			expect(layout.finalWord.cells).toEqual([
				getCell(4, 1),
				getCell(8, 6),
				getCell(0, 0),
				getCell(2, 5)
			]);
			expect(layout.finalWord.cells[0]).toBe(getCell(4, 1));
			expect(getCell(4, 1).isInFinalWord).toBe(true);
			expect(getCell(4, 2).isInFinalWord).toBe(false);
		});

		it('should give spaces and hyphens a cell of their own', () => {
			const { getWord } = setup();

			expect(getWord('w2').cells[2].given).toBe(' ');
			expect(getWord('w1').cells[2].given).toBe('-');
			expect(getWord('w2').lengths).toBe('2, 7');
			expect(getWord('w1').lengths).toBe('2-5');
		});

		it('should mark neighbours that belong to different words', () => {
			const { getCell } = setup(LARGE_CROSSWORD);

			// "beehive" crosses "palpable" and "well-to-do"; the "w" next to it only touches "palpable".
			expect(getCell(10, 9).hasWallAbove).toBe(false);
			expect(getCell(9, 10).hasWallAbove).toBe(true);
			expect(getCell(10, 10).hasWallLeft).toBe(false);
			expect(getCell(8, 9).hasWallLeft).toBe(false);
		});
	});

	describe('edge cases', () => {
		it('should not count punctuation as a letter', () => {
			const { getWord } = setup(
				createCrosswordInstruction('*', 'First letter', [
					{ word: '****** **?', clue: 'A question', x: 0, y: 0, direction: 'HORIZONTAL' }
				])
			);

			expect(getWord('w0').lengths).toBe('6, 2');
		});

		it('should show a crossing letter that only one of the words reveals', () => {
			const { getCell } = setup(
				createCrosswordInstruction('*', 'First letter', [
					{ word: 'c**', clue: 'Pet', x: 0, y: 0, direction: 'HORIZONTAL' },
					{ word: '**', clue: 'Verb', x: 0, y: 0, direction: 'VERTICAL', final: [[1, 0]] }
				])
			);

			expect(getCell(0, 0).given).toBe('c');
			expect(getCell(0, 0).number).toBe(1);
		});

		it('should ignore separators between unrelated words', () => {
			const board = [['*', '*', '__SEPARATOR', '*', '*']];
			const { layout } = setup({
				...createCrosswordInstruction('a', 'First letter', [
					{ word: '**', clue: 'One', x: 0, y: 0, direction: 'HORIZONTAL' },
					{ word: '**', clue: 'Two', x: 3, y: 0, direction: 'HORIZONTAL' }
				]),
				board
			});

			expect(layout.rows[0][2]).toBeNull();
			expect(layout.rows[0][3]?.hasWallLeft).toBe(false);
		});

		it('should use one cell for several letters of the final word', () => {
			const { layout, getCell } = setup(
				createCrosswordInstruction('**-n', 'Repeated letter', [
					{
						word: '***',
						clue: 'Number',
						x: 0,
						y: 0,
						direction: 'HORIZONTAL',
						final: [
							[1, 0],
							[1, 1]
						]
					}
				])
			);

			expect(layout.finalWord.cells[0]).toBe(getCell(1, 0));
			expect(layout.finalWord.cells[1]).toBe(getCell(1, 0));
			expect(layout.finalWord.cells.slice(2).map((cell) => cell.given)).toEqual(['-', 'n']);
		});

		it('should keep a final word letter playable when no word contains it', () => {
			const instruction = createCrosswordInstruction('*', 'Unmatched', [
				{ word: '**', clue: 'One', x: 0, y: 0, direction: 'HORIZONTAL' }
			]);
			instruction.questions[0].lettersInAnswer = null as never;

			const { layout } = setup(instruction);

			expect(layout.finalWord.cells).toEqual([{ id: 'final-word:0', given: null }]);
		});
	});
});
