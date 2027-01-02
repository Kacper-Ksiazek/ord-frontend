import { expect, type Page } from '@playwright/test';
import { createSidebarComponent } from '@e2e/app-layouts';
import { E2E_TEST_IDS } from '@e2e/words/test-ids';

export class CaptureWordsPopoverComponent {
	constructor(private readonly page: Page) {}

	async openFromSidebar(): Promise<void> {
		const sidebar = createSidebarComponent(this.page);
		await sidebar.ensureExpanded();
		await this.page.getByTestId(E2E_TEST_IDS.capturePopover.trigger).click();
		await this.expectOpen();
	}

	async expectOpen(): Promise<void> {
		await this.page.getByTestId(E2E_TEST_IDS.capturePopover.root).waitFor({ state: 'visible' });
	}

	async fillWord(index: number, word: string): Promise<void> {
		await this.page.getByTestId(E2E_TEST_IDS.capturePopover.wordInput(index)).fill(word);
	}

	async clickFillWithAi(): Promise<void> {
		const fillGapsResponse = this.page.waitForResponse(
			(response) =>
				response.request().method() === 'POST' && response.url().includes('/api/v1/words/ai/fill-gaps'),
			{ timeout: 30_000 }
		);

		await this.page.getByTestId(E2E_TEST_IDS.capturePopover.fillWithAi).click();

		const response = await fillGapsResponse;

		if (!response.ok()) {
			const body = await response.text();

			throw new Error(`Fill with AI failed (${response.status()}): ${body}`);
		}
	}

	async waitForFillComplete(index = 0): Promise<void> {
		const root = this.page.getByTestId(E2E_TEST_IDS.capturePopover.root);

		await expect(root.getByTestId(E2E_TEST_IDS.capturePopover.fillRowOverlay)).toHaveCount(0, {
			timeout: 30_000
		});
		await expect(
			root.getByTestId(E2E_TEST_IDS.capturePopover.translationInput(index))
		).not.toHaveValue('', { timeout: 30_000 });
	}

	async clickSave(expectNetwork = true): Promise<void> {
		const saveResponse = expectNetwork
			? this.page.waitForResponse(
					(response) => {
						const path = new URL(response.url()).pathname;

						return (
							response.request().method() === 'POST' &&
							(path === '/api/v1/words/' || path === '/api/v1/words/batch')
						);
					},
					{ timeout: 30_000 }
				)
			: null;

		await this.page.getByTestId(E2E_TEST_IDS.capturePopover.save).click();

		if (!saveResponse) return;

		const response = await saveResponse;

		if (!response.ok()) {
			const body = await response.text();

			throw new Error(`Save word failed (${response.status()}): ${body}`);
		}
	}

	async fillTranslation(index: number, translation: string): Promise<void> {
		await this.page
			.getByTestId(E2E_TEST_IDS.capturePopover.translationInput(index))
			.fill(translation);
	}

	async fillDefinition(index: number, definition: string): Promise<void> {
		const root = this.page.getByTestId(E2E_TEST_IDS.capturePopover.root);
		await root.locator('textarea').nth(index).fill(definition);
	}

	async addRow(): Promise<void> {
		await this.page.getByRole('button', { name: /add more/i }).click();
	}

	async waitForClosed(): Promise<void> {
		await expect(this.page.getByTestId(E2E_TEST_IDS.capturePopover.root)).toBeHidden({
			timeout: 30_000
		});
	}
}

export function createCaptureWordsPopoverComponent(page: Page): CaptureWordsPopoverComponent {
	return new CaptureWordsPopoverComponent(page);
}
