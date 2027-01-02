import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { waitForLearningLanguageStartup } from '@e2e/shared/helpers/wait-for-learning-language-startup';
import { E2E_TEST_IDS as layoutIds } from '$appLayouts/testing/test-ids';
import { E2E_TEST_IDS as homeIds } from '$home/testing/test-ids';
import { E2E_TEST_IDS as wordsIds } from '$words/testing/test-ids';

const PUT_DELAY_MS = 2_500;
const PUT_TIMEOUT_MS = 10_000;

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

test.describe('Learning language switch guard', () => {
	test('blocks main content during a slow language switch so Add words cannot open', async ({
		authenticatedPage: page
	}) => {
		await installEnDeProficienciesMock(page);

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
		await page.getByTestId(homeIds.landingV2.actionAddWords).waitFor({ state: 'visible' });

		const main = page.getByTestId(layoutIds.privateLayout.mainContent);

		await page.getByTestId(layoutIds.sidebar.learningLanguageTrigger).click();
		await page.getByRole('menuitem', { name: 'German', exact: true }).click();

		await expect(main).toHaveAttribute('aria-busy', 'true');
		await expect(main).toHaveCSS('opacity', '0.5');

		await page.getByTestId(homeIds.landingV2.actionAddWords).click({ force: true });
		await expect(page.getByTestId(wordsIds.capturePopover.root)).toHaveCount(0);

		await expect(main).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
	});

	test('rolls back to English after a mocked PUT 500', async ({ authenticatedPage: page }) => {
		await installEnDeProficienciesMock(page);

		await page.route('**/api/v1/users/me/selected-learning-language', async (route) => {
			if (route.request().method() !== 'PUT') {
				await route.continue();

				return;
			}

			await route.fulfill({
				status: 500,
				contentType: 'application/json',
				body: JSON.stringify({ message: 'Mock PUT failure' })
			});
		});

		await page.route('**/api/v1/words**', async (route) => {
			const language = new URL(route.request().url()).searchParams.get('language') ?? 'ENGLISH';

			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify({
					data: [
						{
							id: 'word-1',
							sourceWord: language === 'GERMAN' ? 'hallo' : 'hello',
							translation: 'cześć',
							createdAt: '2027-01-01T09:00:00.000Z',
							type: 'NOUN',
							language
						}
					],
					pagination: { page: 0, perPage: 6, totalResults: 1, totalPages: 1 }
				})
			});
		});

		await waitForLearningLanguageStartup(page);
		await page.goto('/', { waitUntil: 'domcontentloaded' });
		await page.getByText('hello').first().waitFor({ state: 'visible' });

		const trigger = page.getByTestId(layoutIds.sidebar.learningLanguageTrigger);

		await trigger.click();
		await page.getByRole('menuitem', { name: 'German', exact: true }).click();

		await expect(trigger.getByText('English', { exact: true })).toBeVisible({ timeout: 15_000 });
		await expect(page.getByRole('alert')).toBeVisible();
		await expect(page.getByText('hello').first()).toBeVisible();
		await expect(page.getByText('hallo')).toHaveCount(0);
	});

	test('rolls back to English when the PUT hangs until timeout', async ({
		authenticatedPage: page
	}) => {
		await installEnDeProficienciesMock(page);
		await page.clock.install();

		await page.route('**/api/v1/users/me/selected-learning-language', async (route) => {
			if (route.request().method() !== 'PUT') {
				await route.continue();

				return;
			}

			await new Promise((resolve) => setTimeout(resolve, PUT_TIMEOUT_MS + 1_000));
			await route.continue();
		});

		await waitForLearningLanguageStartup(page);
		await page.goto('/', { waitUntil: 'domcontentloaded' });

		const trigger = page.getByTestId(layoutIds.sidebar.learningLanguageTrigger);

		await trigger.click();
		await page.getByRole('menuitem', { name: 'German', exact: true }).click();

		await page.clock.fastForward(PUT_TIMEOUT_MS + 500);

		await expect(trigger.getByText('English', { exact: true })).toBeVisible({ timeout: 15_000 });
		await expect(page.getByRole('alert')).toBeVisible();
	});
});
