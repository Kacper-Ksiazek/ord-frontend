import { expect, type Locator, type Page } from '@playwright/test';
import { CROSSWORD_TEST_IDS } from '$games/testing/crossword.test-ids';

export class CrosswordComponent {
	readonly board: Locator;
	readonly currentClue: Locator;
	readonly nextClue: Locator;
	readonly progress: Locator;
	readonly finish: Locator;
	readonly finishDialog: Locator;
	readonly finishStay: Locator;
	readonly finishConfirm: Locator;

	constructor(private readonly page: Page) {
		this.board = page.getByTestId(CROSSWORD_TEST_IDS.board);
		this.currentClue = page.getByTestId(CROSSWORD_TEST_IDS.currentClue);
		this.nextClue = page.getByTestId(CROSSWORD_TEST_IDS.nextClue);
		this.progress = page.getByTestId(CROSSWORD_TEST_IDS.progress);
		this.finish = page.getByTestId(CROSSWORD_TEST_IDS.finish);
		this.finishDialog = page.getByTestId(CROSSWORD_TEST_IDS.finishDialog);
		this.finishStay = page.getByTestId(CROSSWORD_TEST_IDS.finishStay);
		this.finishConfirm = page.getByTestId(CROSSWORD_TEST_IDS.finishConfirm);
	}

	cell(x: number, y: number): Locator {
		return this.page.getByTestId(CROSSWORD_TEST_IDS.cell(x, y));
	}

	finalWordCell(index: number): Locator {
		return this.page.getByTestId(CROSSWORD_TEST_IDS.finalWordCell(index));
	}

	clue(wordId: string): Locator {
		return this.page.getByTestId(CROSSWORD_TEST_IDS.clue(wordId));
	}

	reviewedWord(wordId: string): Locator {
		return this.page.getByTestId(CROSSWORD_TEST_IDS.reviewedWord(wordId));
	}

	/** Types into whatever has the focus, like a player does. */
	async type(text: string): Promise<void> {
		await this.page.keyboard.type(text);
	}

	/** Playwright has no on-screen keyboard: shrink the visual viewport as one does. */
	async openOnScreenKeyboard(height: number): Promise<void> {
		await this.page.evaluate((keyboardHeight) => {
			const viewport = window.visualViewport;

			if (!viewport) throw new Error('No visual viewport');

			const visibleHeight = window.innerHeight - keyboardHeight;

			Object.defineProperty(viewport, 'height', { get: () => visibleHeight });
			viewport.dispatchEvent(new Event('resize'));
		}, height);
	}

	/** The cell being typed in is visible, with the current clue between it and the keyboard. */
	async expectCurrentClueAbove(keyboardHeight: number, cell: Locator): Promise<void> {
		const visibleHeight = (this.page.viewportSize()?.height ?? 0) - keyboardHeight;

		await expect(async () => {
			const clueBox = await this.currentClue.boundingBox();
			const cellBox = await cell.boundingBox();

			if (!clueBox || !cellBox) throw new Error('The clue or the cell is not rendered');

			expect(clueBox.y + clueBox.height).toBeLessThanOrEqual(visibleHeight);
			expect(cellBox.y).toBeGreaterThan(0);
			expect(cellBox.y + cellBox.height).toBeLessThanOrEqual(clueBox.y);
		}).toPass({ timeout: 5_000 });
	}
}

export function createCrosswordComponent(page: Page): CrosswordComponent {
	return new CrosswordComponent(page);
}
