import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { E2E_TEST_IDS } from '$home/testing/test-ids';
import { measureViewportContentOverflow } from '@e2e/shared/helpers/measure-viewport-overflow';

test.describe('UX audit: viewport resize', () => {
	test('home fits horizontally after desktop-to-mobile resize without reload', async ({
		authenticatedPage: page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/', { waitUntil: 'domcontentloaded' });
		await page.getByTestId(E2E_TEST_IDS.landingV2.page).waitFor({ state: 'visible' });

		// Stress the main scroll column like a user who scrolled wide desktop content.
		await page.evaluate(() => {
			const mainColumn = document.querySelector('main')?.parentElement;
			if (mainColumn instanceof HTMLElement) {
				mainColumn.scrollLeft = 400;
			}
		});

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

		const overflow = await measureViewportContentOverflow(page);

		expect(
			overflow.documentScrollWidth,
			`document scrollWidth=${overflow.documentScrollWidth} clientWidth=${overflow.documentClientWidth}`
		).toBeLessThanOrEqual(overflow.documentClientWidth + 1);

		const pastViewport = overflow.offenders.filter((o) => o.right > overflow.viewportWidth + 1);

		expect(
			pastViewport,
			`visible content past viewport: ${JSON.stringify(pastViewport.slice(0, 8), null, 2)}`
		).toEqual([]);
	});

	test('overflow helper fails on pre-fix shell injection (regression guard)', async ({
		authenticatedPage: page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/', { waitUntil: 'domcontentloaded' });
		await page.getByTestId(E2E_TEST_IDS.landingV2.page).waitFor({ state: 'visible' });

		await page.evaluate(() => {
			const appRoot = document.querySelector('.app-bg-col');
			if (appRoot instanceof HTMLElement) {
				appRoot.classList.remove('w-full', 'max-w-full');
				appRoot.classList.add('w-screen');
				appRoot.style.minWidth = '1280px';
			}
		});

		await page.setViewportSize({ width: 390, height: 844 });
		await page.waitForFunction(() => window.matchMedia('(max-width: 767px)').matches);

		const overflow = await measureViewportContentOverflow(page);
		const pastViewport = overflow.offenders.filter((o) => o.right > overflow.viewportWidth + 1);

		expect(overflow.documentScrollWidth).toBeGreaterThan(overflow.documentClientWidth + 1);
		expect(pastViewport.some((o) => o.className.includes('app-bg-col'))).toBe(true);
	});
});
