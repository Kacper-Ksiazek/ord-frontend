import type { Page } from '@playwright/test';

/**
 * Private layout mounts the learning-language switcher, which GETs proficiencies and may
 * auto-PUT selected-learning-language when the saved value is not in the user's proficiencies.
 * Journey tests should wait for that startup work before asserting navigation or home progress.
 */
export async function waitForLearningLanguageStartup(page: Page): Promise<void> {
	const proficienciesResponse = page.waitForResponse(
		(response) =>
			response.url().includes('/api/v1/language-proficiencies') &&
			response.request().method() === 'GET' &&
			response.ok(),
		{ timeout: 30_000 }
	);

	const reconcileResponse = page
		.waitForResponse(
			(response) =>
				response.url().includes('/users/me/selected-learning-language') &&
				response.request().method() === 'PUT',
			{ timeout: 8_000 }
		)
		.catch(() => undefined);

	await proficienciesResponse;
	await reconcileResponse;
}
