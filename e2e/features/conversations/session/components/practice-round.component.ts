import { expect, type Locator, type Page } from '@playwright/test';
import { E2E_TEST_IDS } from '@e2e/conversations/test-ids';

const ids = E2E_TEST_IDS.session;

export class PracticeRoundComponent {
	readonly start: Locator;
	readonly startButton: Locator;
	readonly card: Locator;
	readonly answer: Locator;
	readonly checkButton: Locator;
	readonly showAnswerButton: Locator;
	readonly result: Locator;
	readonly nextButton: Locator;
	readonly end: Locator;
	readonly savePhraseButton: Locator;
	readonly doneButton: Locator;
	readonly wordsToInclude: Locator;

	constructor(page: Page) {
		this.start = page.getByTestId(ids.practiceStart);
		this.startButton = page.getByTestId(ids.practiceStartButton);
		this.card = page.getByTestId(ids.practiceCard);
		this.answer = page.getByTestId(ids.practiceAnswer);
		this.checkButton = page.getByTestId(ids.practiceCheck);
		this.showAnswerButton = page.getByTestId(ids.practiceShowAnswer);
		this.result = page.getByTestId(ids.practiceResult);
		this.nextButton = page.getByTestId(ids.practiceNext);
		this.end = page.getByTestId(ids.practiceEnd);
		this.savePhraseButton = page.getByTestId(ids.practiceSavePhrase);
		this.doneButton = page.getByTestId(ids.practiceDone);
		this.wordsToInclude = page.getByTestId(ids.wordToInclude);
	}

	async expectPosition(position: number, total: number): Promise<void> {
		await expect(this.card).toContainText(`${position} of ${total}`);
	}

	async answerWith(text: string): Promise<void> {
		await this.answer.fill(text);
		await this.checkButton.click();
		await expect(this.result).toBeVisible();
	}
}

export function createPracticeRoundComponent(page: Page): PracticeRoundComponent {
	return new PracticeRoundComponent(page);
}
