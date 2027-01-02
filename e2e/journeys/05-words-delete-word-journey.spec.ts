import { expect } from '@playwright/test';
import { test } from '@e2e/shared/fixtures/auth.fixture';
import { isE2eAuthConfigured } from '@e2e/shared/fixtures/test-env';
import { uniqueE2eWord } from '@e2e/shared/helpers/unique-e2e-word';
import { createWordWithAiFill, createWordsInboxPage } from '@e2e/words';
import { E2E_TEST_IDS } from '@e2e/words/test-ids';

test.describe('Words delete journey', () => {
	test.beforeEach(() => {
		test.skip(!isE2eAuthConfigured(), 'E2E_OTP_CODE or E2E_OTP_FETCH_URL required');
	});

	test('delete a word from the detail panel after confirmation', async ({
		authenticatedPage
	}, testInfo) => {
		const sourceWord = uniqueE2eWord('delete', testInfo.workerIndex);
		const wordsInboxPage = createWordsInboxPage(authenticatedPage);

		await test.step('01. Seed inbox word', async () => {
			await createWordWithAiFill(authenticatedPage, sourceWord);
		});

		await test.step('02. Open word detail', async () => {
			await wordsInboxPage.goto();
			await wordsInboxPage.expectLoaded();
			await wordsInboxPage.search(sourceWord);
			await wordsInboxPage.openWordBySourceText(sourceWord);
		});

		await test.step('03. Confirm delete in dialog', async () => {
			await authenticatedPage.getByTestId(E2E_TEST_IDS.inbox.detailDelete).click();
			const dialog = authenticatedPage.getByTestId(E2E_TEST_IDS.inbox.deleteConfirmDialog);
			await dialog.waitFor({ state: 'visible' });
			await authenticatedPage.getByTestId(E2E_TEST_IDS.inbox.deleteConfirmButton).click();
		});

		await test.step('04. Word disappears from list', async () => {
			await expect(authenticatedPage.getByTestId(E2E_TEST_IDS.inbox.detailPanel)).toBeHidden({
				timeout: 15_000
			});
			await wordsInboxPage.search(sourceWord);
			await expect(wordsInboxPage.list.getByText(sourceWord, { exact: true })).toHaveCount(0, {
				timeout: 15_000
			});
		});
	});
});
