import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { waitForLearningLanguageStartup } from '@e2e/shared/helpers/wait-for-learning-language-startup';
import { E2E_TEST_IDS as layoutIds } from '$appLayouts/testing/test-ids';
import { E2E_TEST_IDS as homeIds } from '$home/testing/test-ids';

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
	test('keeps English after EN→DE→EN when a held GERMAN PUT response arrives late', async ({
		authenticatedPage: page
	}) => {
		await page.addInitScript(() => {
			const unlock = () => {
				document
					.querySelectorAll('[data-testid="sidebar-learning-language-trigger"]')
					.forEach((element) => {
						element.removeAttribute('disabled');
						element.removeAttribute('aria-busy');
					});
			};

			unlock();
			new MutationObserver(unlock).observe(document.documentElement, {
				childList: true,
				subtree: true,
				attributes: true
			});
		});

		await installEnDeProficienciesMock(page);

		const germanPutGate: { release: (() => void) | null } = { release: null };

		await page.route('**/api/v1/users/me/selected-learning-language', async (route) => {
			if (route.request().method() !== 'PUT') {
				await route.continue();

				return;
			}

			const body = route.request().postDataJSON() as { selectedLearningLanguage: string };

			if (body.selectedLearningLanguage === 'GERMAN') {
				await new Promise<void>((resolve) => {
					germanPutGate.release = resolve;
				});
			}

			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify({ selectedLearningLanguage: body.selectedLearningLanguage })
			});
		});

		await page.route('**/api/v1/words**', async (route) => {
			const language = new URL(route.request().url()).searchParams.get('language') ?? 'ENGLISH';

			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify({
					data:
						language === 'GERMAN'
							? []
							: [
									{
										id: 'word-1',
										sourceWord: 'hello',
										translation: 'cześć',
										createdAt: '2027-01-01T09:00:00.000Z',
										type: 'NOUN',
										language: 'ENGLISH'
									}
								],
					pagination: { page: 0, perPage: 6, totalResults: language === 'GERMAN' ? 0 : 1, totalPages: 1 }
				})
			});
		});

		await waitForLearningLanguageStartup(page);
		await page.goto('/', { waitUntil: 'domcontentloaded' });
		await page.getByText('hello').first().waitFor({ state: 'visible' });

		const trigger = page.getByTestId(layoutIds.sidebar.learningLanguageTrigger);

		const germanPut = page.waitForRequest(
			(request) =>
				request.url().includes('/users/me/selected-learning-language') &&
				request.method() === 'PUT' &&
				(request.postDataJSON() as { selectedLearningLanguage: string }).selectedLearningLanguage ===
					'GERMAN'
		);

		await trigger.click();
		await page.getByRole('menuitem', { name: 'German', exact: true }).click();
		await germanPut;

		await trigger.click({ force: true });
		await page.getByTestId(layoutIds.sidebar.learningLanguageMenu).waitFor({ state: 'visible' });
		await page.getByRole('menuitem', { name: 'English', exact: true }).click({ force: true });

		await expect(page.getByText('hello').first()).toBeVisible({ timeout: 15_000 });

		germanPutGate.release?.();

		await expect(trigger.getByText('English', { exact: true })).toBeVisible({ timeout: 15_000 });
		await expect(page.getByTestId(homeIds.landingV2.recentWordsSection)).toContainText('hello');
		await expect(trigger.getByText('German', { exact: true })).toHaveCount(0);
	});
});
