import { test, expect } from '@playwright/test';
import { measureViewportContentOverflow } from '@e2e/shared/helpers/measure-viewport-overflow';

/**
 * Self-test for measureViewportContentOverflow only (not a layout regression proof).
 */
test.describe('measureViewportContentOverflow helper self-test', () => {
	test('detects a deliberately wide element inside the page', async ({ page }) => {
		await page.setContent(
			'<div class="app-bg-col"><div data-testid="wide" style="width:600px;height:40px;background:red"></div></div>',
			{ waitUntil: 'domcontentloaded' }
		);
		await page.setViewportSize({ width: 390, height: 844 });

		const report = await measureViewportContentOverflow(page);

		expect(report.documentScrollWidth).toBeGreaterThan(report.documentClientWidth);
		expect(report.offenders.some((o) => o.testId === 'wide')).toBe(true);
	});
});
