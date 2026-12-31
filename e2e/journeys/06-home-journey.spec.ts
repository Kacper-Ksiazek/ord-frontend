import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { testEnv } from '@e2e/shared/fixtures/test-env';
import { uniqueE2eWord } from '@e2e/shared/helpers/unique-e2e-word';
import { createHomePage } from '@e2e/home';
import { beginLearningLanguageStartupWait } from '@e2e/shared/helpers/wait-for-learning-language-startup';

const PROGRESS_API_PATH = /\/api\/v1\/progress\/(overview|events)/;

test.describe('Home journey', () => {
	test('progress loads from the API, reflects a new word and recovers from an error', async ({
		authenticatedPage
	}, testInfo) => {
		const homePage = createHomePage(authenticatedPage);
		const word = uniqueE2eWord('home', testInfo.workerIndex);

		await test.step('01. Open home and load progress from the API', async () => {
			const languageStartup = beginLearningLanguageStartupWait(authenticatedPage);
			const overviewResponse = authenticatedPage.waitForResponse(
				(response) => response.url().includes('/api/v1/progress/overview') && response.ok()
			);
			const eventsResponse = authenticatedPage.waitForResponse(
				(response) => response.url().includes('/api/v1/progress/events') && response.ok()
			);

			await homePage.goto();
			await homePage.expectLoaded();
			await Promise.all([languageStartup, overviewResponse, eventsResponse]);

			await expect(homePage.overview).toContainText(/Level \d+/);
			await expect(homePage.mastery).toBeVisible();
			await expect(homePage.goals).toBeVisible();
			await expect(homePage.activity).toBeVisible();
		});

		await test.step('02. Add a word through the API and see it on home', async () => {
			const createResponse = await authenticatedPage.request.post(`${testEnv.apiUrl}/api/v1/words/`, {
				headers: { Origin: testEnv.baseUrl },
				data: {
					type: 'NOUN',
					sourceWord: word,
					translation: 'słowo testowe',
					definition: 'A word added by the home journey',
					language: 'ENGLISH'
				}
			});

			expect(createResponse.ok()).toBe(true);

			const languageStartup = beginLearningLanguageStartupWait(authenticatedPage);
			await homePage.goto();
			await languageStartup;
			await homePage.expectLoaded();
			await expect(homePage.recentWord(word)).toBeVisible();
			await expect(homePage.activity).toContainText(word);
		});

		await test.step('03. Show an error with retry when progress fails, then recover', async () => {
			let failProgress = true;

			await authenticatedPage.route(PROGRESS_API_PATH, async (route) => {
				if (failProgress && route.request().url().includes('/progress/overview')) {
					await route.fulfill({
						status: 500,
						contentType: 'application/json',
						body: JSON.stringify({ message: 'Progress is unavailable', status: 500 })
					});

					return;
				}

				await route.continue();
			});

			const languageStartup = beginLearningLanguageStartupWait(authenticatedPage);
			await homePage.goto();
			await languageStartup;
			await expect(homePage.overviewError).toBeVisible();
			await expect(homePage.overview).toBeHidden();

			failProgress = false;
			await homePage.overviewError.getByRole('button').click();

			await expect(homePage.overview).toContainText(/Level \d+/);
			await expect(homePage.overviewError).toBeHidden();
		});
	});
});
