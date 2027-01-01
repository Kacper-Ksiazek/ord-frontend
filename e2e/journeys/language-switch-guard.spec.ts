import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { waitForLearningLanguageStartup } from '@e2e/shared/helpers/wait-for-learning-language-startup';
import { E2E_TEST_IDS as layoutIds } from '$appLayouts/testing/test-ids';
import { E2E_TEST_IDS as homeIds } from '$home/testing/test-ids';
import { E2E_TEST_IDS as wordsIds } from '$words/testing/test-ids';

const PUT_DELAY_MS = 2_500;

test.describe('Learning language switch guard', () => {
	test('blocks main content during a slow language switch so Add words cannot open', async ({
		authenticatedPage: page
	}) => {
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

		await page.route('**/api/v1/users/me/selected-learning-language', async (route) => {
			if (route.request().method() !== 'PUT') {
				await route.continue();

				return;
			}

			await new Promise((resolve) => setTimeout(resolve, PUT_DELAY_MS));
			await route.continue();
		});

		await waitForLearningLanguageStartup(page);
		await page.goto('/', { waitUntil: 'domcontentloaded' });
		await page.getByTestId(homeIds.landingV2.page).waitFor({ state: 'visible' });

		const main = page.getByTestId(layoutIds.privateLayout.mainContent);

		await page.getByTestId(layoutIds.sidebar.learningLanguageTrigger).click();
		await page.getByRole('menuitem', { name: 'German', exact: true }).click();

		await expect(main).toHaveAttribute('aria-busy', 'true');
		await expect(main).toHaveCSS('opacity', '0.5');

		await page.getByTestId(homeIds.landingV2.actionAddWords).click({ force: true });
		await expect(page.getByTestId(wordsIds.capturePopover.root)).toHaveCount(0);

		await expect(main).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
	});
});
