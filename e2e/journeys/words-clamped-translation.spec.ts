import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { E2E_TEST_IDS } from '$words/testing/test-ids';

const WORD_VISIBLE_ID = 'w-verbatim-visible';
const WORD_CLAMPED_ID = 'w-long-clamped';

const MOCK_WORDS = [
	{
		id: WORD_VISIBLE_ID,
		sourceWord: 'verbatim',
		language: 'ENGLISH',
		type: 'ADVERB',
		translation: 'dosłownie, słowo w słowo, wiernie oddając treść oryginału bez zmian',
		createdAt: '2027-01-02T10:00:00Z',
		updatedAt: '2027-01-02T10:00:00Z'
	},
	{
		id: WORD_CLAMPED_ID,
		sourceWord: 'contingency',
		language: 'ENGLISH',
		type: 'NOUN',
		translation:
			'zdarzenie losowe, okoliczność przypadkowa, sytuacja nieprzewidziana wymagająca szybkiej reakcji i elastycznego planowania awaryjnego oraz koordynacji wielu interesariuszy w krótkim czasie, gdy trzeba jednocześnie dbać o bezpieczeństwo ludzi, ciągłość działania organizacji i zgodność z procedurami',
		createdAt: '2027-01-01T10:00:00Z',
		updatedAt: '2027-01-01T10:00:00Z'
	}
];

async function installWordsInboxMock(page: import('@playwright/test').Page) {
	await page.route('**/api/v1/words**', async (route) => {
		if (route.request().method() !== 'GET') {
			await route.continue();

			return;
		}

		await route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({
				data: MOCK_WORDS,
				pagination: { page: 0, perPage: 50, totalResults: MOCK_WORDS.length, totalPages: 1 }
			})
		});
	});

	await page.route('**/api/v1/words/overview', async (route) => {
		await route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({ bookmarkedCount: 0, totalWords: MOCK_WORDS.length })
		});
	});

	await page.route('**/api/v1/banks', async (route) => {
		await route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify([])
		});
	});
}

test.describe('Vocabulary translation Show more', () => {
	test.beforeEach(async ({ authenticatedPage: page }) => {
		await installWordsInboxMock(page);
		await page.goto('/words', { waitUntil: 'domcontentloaded' });
		await page.getByTestId(E2E_TEST_IDS.inbox.page).waitFor({ state: 'visible' });
	});

	test('hides toggle when translation fits; long rows expand in place without opening details', async ({
		page
	}) => {
		const shortRow = page.getByTestId(E2E_TEST_IDS.inbox.row(WORD_VISIBLE_ID));
		await shortRow.waitFor({ state: 'visible' });
		await expect(shortRow.getByTestId(E2E_TEST_IDS.inbox.clampedTranslationToggle)).toHaveCount(0);

		const longRow = page.getByTestId(E2E_TEST_IDS.inbox.row(WORD_CLAMPED_ID));
		await longRow.waitFor({ state: 'visible' });
		const toggle = longRow.getByTestId(E2E_TEST_IDS.inbox.clampedTranslationToggle);
		await expect(toggle).toBeVisible();
		await expect(toggle).toHaveText(/Show more/i);

		await toggle.click();
		await expect(toggle).toHaveText(/Show less/i);
		const detailActivator = longRow.locator('div[role="button"][aria-pressed]');
		await expect(detailActivator).toHaveAttribute('aria-pressed', 'false');

		await toggle.click();
		await expect(toggle).toHaveText(/Show more/i);
		await expect(detailActivator).toHaveAttribute('aria-pressed', 'false');
	});
});
