import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { isE2eAuthConfigured } from '@e2e/shared/fixtures/test-env';
import { createCaptureWordsPopoverComponent, createWordsInboxPage } from '@e2e/words';
import { E2E_TEST_IDS } from '$words/testing/test-ids';

test.describe('05 — Add words batch validation', () => {
	test.beforeEach(() => {
		test.skip(!isE2eAuthConfigured(), 'E2E_OTP_CODE or E2E_OTP_FETCH_URL required');
	});

	test('blocks an overlong translation client-side and does not call the save API', async ({
		authenticatedPage
	}) => {
		const capture = createCaptureWordsPopoverComponent(authenticatedPage);
		const batchSaveUrls: string[] = [];
		authenticatedPage.on('request', (request) => {
			if (request.url().includes('/api/v1/words/batch')) {
				batchSaveUrls.push(request.url());
			}
		});

		await test.step('01. Prepare two filled rows, then exceed the translation limit on one', async () => {
			const wordsInboxPage = createWordsInboxPage(authenticatedPage);
			await wordsInboxPage.goto();
			await wordsInboxPage.expectLoaded();
			await capture.openFromSidebar();
			await capture.fillWord(0, 'qatestbook');
			await capture.addRow();
			await capture.fillWord(1, 'qatestapple');
			await capture.clickFillWithAi();
			await capture.waitForFillComplete(0);
			await capture.waitForFillComplete(1);

			const translationInput = authenticatedPage.getByTestId(
				E2E_TEST_IDS.capturePopover.translationInput(1)
			);
			await translationInput.evaluate((element) => {
				const input = element as HTMLInputElement;
				input.removeAttribute('maxlength');
				input.value = 'a'.repeat(256);
				input.dispatchEvent(new Event('input', { bubbles: true }));
			});
		});

		await test.step('02. Save shows inline validation instead of a generic failure', async () => {
			await capture.clickSave(false);

			await expect(
				authenticatedPage.getByTestId(E2E_TEST_IDS.capturePopover.saveValidationAlert)
			).toBeVisible();
			await expect(
				authenticatedPage.getByTestId(E2E_TEST_IDS.capturePopover.translationFieldError(1))
			).toContainText(/255/);
			await expect(
				authenticatedPage.getByTestId(E2E_TEST_IDS.capturePopover.saveStatusError)
			).toHaveCount(0);
			expect(batchSaveUrls).toHaveLength(0);
		});
	});
});
