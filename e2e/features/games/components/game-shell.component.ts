import type { Locator, Page } from '@playwright/test';
import { E2E_TEST_IDS } from '@e2e/games/test-ids';

/** The frame around every game: loading, errors, leaving and result. */
export class GameShellComponent {
	readonly loading: Locator;
	readonly play: Locator;
	readonly notEnoughWords: Locator;
	readonly startError: Locator;
	readonly leaveButton: Locator;
	readonly leaveDialog: Locator;
	readonly leaveConfirm: Locator;
	readonly leaveStay: Locator;
	readonly result: Locator;

	constructor(page: Page) {
		this.loading = page.getByTestId(E2E_TEST_IDS.shell.loading);
		this.play = page.getByTestId(E2E_TEST_IDS.shell.play);
		this.notEnoughWords = page.getByTestId(E2E_TEST_IDS.shell.notEnoughWords);
		this.startError = page.getByTestId(E2E_TEST_IDS.shell.startError);
		this.leaveButton = page.getByTestId(E2E_TEST_IDS.shell.leave);
		this.leaveDialog = page.getByTestId(E2E_TEST_IDS.shell.leaveDialog);
		this.leaveConfirm = page.getByTestId(E2E_TEST_IDS.shell.leaveConfirm);
		this.leaveStay = page.getByTestId(E2E_TEST_IDS.shell.leaveStay);
		this.result = page.getByTestId(E2E_TEST_IDS.shell.result);
	}
}

export function createGameShellComponent(page: Page): GameShellComponent {
	return new GameShellComponent(page);
}
