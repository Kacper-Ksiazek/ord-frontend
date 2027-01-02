import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { beginLearningLanguageStartupWait } from '@e2e/shared/helpers/wait-for-learning-language-startup';
import { E2E_TEST_IDS as layoutIds } from '$appLayouts/testing/test-ids';

const RECONCILE_PUT_DELAY_MS = 2_500;

async function installEnDeProficienciesMock(page: import('@playwright/test').Page) {
	await page.route('**/api/v1/language-proficiencies', async (route) => {
		if (route.request().method() !== 'GET') {
			await route.continue();

			return;
		}

		await route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({ ENGLISH: 'B1', GERMAN: 'B2' })
		});
	});
}

test.describe('Learning language switch race (last choice wins)', () => {
	test('ignores a stale reconcile PUT when the user picks another language during overlap', async ({
		authenticatedPage: page
	}) => {
		await installEnDeProficienciesMock(page);

		let serverLanguage = 'FRENCH';

		await page.route('**/api/v1/users/me', async (route) => {
			if (route.request().method() !== 'GET') {
				await route.continue();

				return;
			}

			const response = await route.fetch();
			const user = await response.json();

			await route.fulfill({
				response,
				json: { ...user, selectedLearningLanguage: serverLanguage }
			});
		});

		await page.route('**/api/v1/users/me/selected-learning-language', async (route) => {
			if (route.request().method() !== 'PUT') {
				await route.continue();

				return;
			}

			const body = route.request().postDataJSON() as { selectedLearningLanguage: string };
			const isReconcilePut =
				body.selectedLearningLanguage === 'ENGLISH' && serverLanguage === 'FRENCH';

			if (isReconcilePut) {
				await new Promise((resolve) => setTimeout(resolve, RECONCILE_PUT_DELAY_MS));
			}

			serverLanguage = body.selectedLearningLanguage;

			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify({ selectedLearningLanguage: body.selectedLearningLanguage })
			});
		});

		const reconcilePutStarted = page.waitForRequest((request) => {
			if (!request.url().includes('/users/me/selected-learning-language')) {
				return false;
			}

			if (request.method() !== 'PUT') {
				return false;
			}

			const body = request.postDataJSON() as { selectedLearningLanguage?: string };

			return body.selectedLearningLanguage === 'ENGLISH' && serverLanguage === 'FRENCH';
		});

		const startupDone = beginLearningLanguageStartupWait(page);
		await page.reload({ waitUntil: 'domcontentloaded' });
		await Promise.all([startupDone, reconcilePutStarted]);

		const trigger = page.getByTestId(layoutIds.sidebar.learningLanguageTrigger);

		await trigger.click({ force: true });
		await page.getByRole('menuitem', { name: 'German', exact: true }).click({ force: true });

		await expect(trigger.getByText('German', { exact: true })).toBeVisible({ timeout: 15_000 });
		await expect(trigger.getByText('English', { exact: true })).toHaveCount(0);
	});
});
