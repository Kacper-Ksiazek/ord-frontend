import { expect, test } from '@playwright/test';
import { authenticateViaOtp } from '@e2e/auth';
import { createCaptureWordsPopoverComponent } from '@e2e/words';
import { E2E_TEST_IDS } from '$words/testing/test-ids';

test.describe('05 — Add words batch validation', () => {
	test('blocks an overlong translation client-side and does not call the save API', async ({
		page
	}) => {
		await test.step('01. Sign in', async () => {
			await authenticateViaOtp(page);
		});

		const capture = createCaptureWordsPopoverComponent(page);
		const batchSaveUrls: string[] = [];
		page.on('request', (request) => {
			if (request.url().includes('/api/v1/words/batch')) {
				batchSaveUrls.push(request.url());
			}
		});

		await test.step('02. Prepare two filled rows, then exceed the translation limit on one', async () => {
			await capture.openFromSidebar();
			await capture.fillWord(0, 'qatestbook');
			await capture.fillWord(1, 'qatestapple');
			await capture.clickFillWithAi();
			await capture.waitForFillComplete(1);

			const translationInput = page.getByTestId(E2E_TEST_IDS.capturePopover.translationInput(1));
			await translationInput.evaluate((element) => {
				const input = element as HTMLInputElement;
				input.removeAttribute('maxlength');
				input.value = 'a'.repeat(256);
				input.dispatchEvent(new Event('input', { bubbles: true }));
			});
		});

		await test.step('03. Save shows inline validation instead of a generic failure', async () => {
			await capture.clickSave(false);

			await expect(page.getByTestId(E2E_TEST_IDS.capturePopover.saveValidationAlert)).toBeVisible();
			await expect(
				page.getByTestId(E2E_TEST_IDS.capturePopover.translationFieldError(1))
			).toContainText(/255/);
			await expect(page.getByTestId(E2E_TEST_IDS.capturePopover.saveStatusError)).toHaveCount(0);
			expect(batchSaveUrls).toHaveLength(0);
		});
	});
});