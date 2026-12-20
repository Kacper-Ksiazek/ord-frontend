import { expect, type Locator, type Page } from '@playwright/test';
import { E2E_TEST_IDS } from '@e2e/home/test-ids';

export class HomePage {
	readonly path = '/';

	readonly page: Page;
	readonly root: Locator;
	readonly progressSection: Locator;
	readonly overview: Locator;
	readonly overviewError: Locator;
	readonly mastery: Locator;
	readonly goals: Locator;
	readonly activity: Locator;
	readonly recentWordsSection: Locator;

	constructor(page: Page) {
		this.page = page;
		this.root = page.getByTestId(E2E_TEST_IDS.landingV2.page);
		this.progressSection = page.getByTestId(E2E_TEST_IDS.landingV2.progress.section);
		this.overview = page.getByTestId(E2E_TEST_IDS.landingV2.progress.overview);
		this.overviewError = page.getByTestId(E2E_TEST_IDS.landingV2.progress.overviewError);
		this.mastery = page.getByTestId(E2E_TEST_IDS.landingV2.progress.mastery);
		this.goals = page.getByTestId(E2E_TEST_IDS.landingV2.progress.goals);
		this.activity = page.getByTestId(E2E_TEST_IDS.landingV2.progress.activity);
		this.recentWordsSection = page.getByTestId(E2E_TEST_IDS.landingV2.recentWordsSection);
	}

	async goto(): Promise<void> {
		await this.page.goto(this.path);
	}

	async expectLoaded(): Promise<void> {
		await expect(this.root).toBeVisible();
		await expect(this.progressSection).toBeVisible();
	}

	/** Words are listed newest first, so a word added a moment ago shows up in the carousel. */
	recentWord(sourceWord: string): Locator {
		return this.recentWordsSection.getByText(sourceWord, { exact: true });
	}
}

export function createHomePage(page: Page): HomePage {
	return new HomePage(page);
}
