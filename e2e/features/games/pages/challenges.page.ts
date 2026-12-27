import { expect, type Locator, type Page } from '@playwright/test';
import { E2E_TEST_IDS } from '@e2e/games/test-ids';

export class ChallengesPage {
	readonly path = '/challenges';

	readonly root: Locator;

	constructor(private readonly page: Page) {
		this.root = page.getByTestId(E2E_TEST_IDS.challenges.page);
	}

	async openFromSidebar(): Promise<void> {
		await this.page.locator(`#app-sidebar a[href="${this.path}"]`).click();
	}

	async expectLoaded(): Promise<void> {
		await expect(this.root).toBeVisible();
	}

	async startGame(type: string, difficulty: 'EASY' | 'MEDIUM' | 'HARD'): Promise<void> {
		await this.page.getByTestId(E2E_TEST_IDS.challenges.difficulty(difficulty)).click();
		await this.page.getByTestId(E2E_TEST_IDS.challenges.start(type)).click();
	}
}

export function createChallengesPage(page: Page): ChallengesPage {
	return new ChallengesPage(page);
}
