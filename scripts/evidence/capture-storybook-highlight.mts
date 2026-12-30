/**
 * Storybook evidence capture (mocked data). Requires `bun run storybook` on STORYBOOK_URL.
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const storybookUrl = process.env.STORYBOOK_URL ?? 'http://localhost:6006';
const label = process.env.EVIDENCE_LABEL ?? 'capture';
const artifactsDir = process.env.EVIDENCE_DIR ?? path.join('evidence', 'highlight-tooltips');

const storyId =
	process.env.STORYBOOK_STORY_ID ??
	'features-conversations-learning-tip-highlight-evidence--mocked-dual-hint-phrase';
const storyPath = `/iframe.html?id=${storyId}&viewMode=story`;

async function screenshot(page: import('playwright').Page, name: string) {
	const file = path.join(artifactsDir, label, name);
	await page.screenshot({ path: file, fullPage: false });
	console.log(`saved ${file}`);
}

async function main() {
	await mkdir(path.join(artifactsDir, label), { recursive: true });

	const browser = await chromium.launch();
	const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

	await page.goto(`${storybookUrl}${storyPath}`, {
		waitUntil: 'domcontentloaded',
		timeout: 120_000
	});
	await page.getByRole('button').first().waitFor({ state: 'visible', timeout: 120_000 });

	await screenshot(page, '01-dual-hint-inline.png');

	const highlight = page.getByRole('button', { name: /have a chance to/i });
	await highlight.hover();
	await page.waitForTimeout(300);
	await screenshot(page, '02-hover-popover-open.png');

	await highlight.click();
	await page.waitForTimeout(200);
	await screenshot(page, '03-after-click-cycle.png');

	await page.mouse.click(1300, 200);
	await page.waitForTimeout(200);
	await screenshot(page, '04-after-outside-click.png');

	await browser.close();
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
