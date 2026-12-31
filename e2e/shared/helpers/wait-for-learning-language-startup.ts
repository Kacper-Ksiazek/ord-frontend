import type { Page } from '@playwright/test';

function isProficienciesGet(response: {
	url: () => string;
	request: () => { method: () => string };
	ok: () => boolean;
}) {
	return (
		response.url().includes('/api/v1/language-proficiencies') &&
		response.request().method() === 'GET' &&
		response.ok()
	);
}

function isSelectedLanguagePut(response: {
	url: () => string;
	request: () => { method: () => string };
}) {
	return (
		response.url().includes('/users/me/selected-learning-language') &&
		response.request().method() === 'PUT'
	);
}

/**
 * Register listeners **before** navigation (goto/reload). Returns a promise to await after navigation.
 */
export function beginLearningLanguageStartupWait(page: Page): Promise<void> {
	const proficienciesResponse = page.waitForResponse(isProficienciesGet, { timeout: 30_000 });

	const reconcileResponse = page
		.waitForResponse(isSelectedLanguagePut, { timeout: 8_000 })
		.catch(() => undefined);

	return Promise.all([proficienciesResponse, reconcileResponse]).then(() => undefined);
}

/**
 * After login the first proficiencies GET may already have completed; reload so the wait can observe it.
 */
export async function waitForLearningLanguageStartup(page: Page): Promise<void> {
	const startupDone = beginLearningLanguageStartupWait(page);
	await page.reload({ waitUntil: 'domcontentloaded' });
	await startupDone;
}
