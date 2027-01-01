import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { E2E_TEST_IDS } from '$home/testing/test-ids';

test.describe('UX audit: viewport resize', () => {
	test('home fits horizontally after desktop-to-mobile resize without reload', async ({
		authenticatedPage: page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/', { waitUntil: 'domcontentloaded' });
		await page.getByTestId(E2E_TEST_IDS.landingV2.page).waitFor({ state: 'visible' });

		await page.setViewportSize({ width: 390, height: 844 });

		await page.waitForFunction(() => window.matchMedia('(max-width: 767px)').matches);

		await expect
			.poll(
				async () =>
					page.evaluate(() => {
						const doc = document.documentElement;

						return doc.scrollWidth > doc.clientWidth + 1;
					}),
				{ timeout: 5_000 }
			)
			.toBe(false);
	});
});
