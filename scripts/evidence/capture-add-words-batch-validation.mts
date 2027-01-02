/**
 * Add-words batch validation evidence (mocked API — not production).
 *
 *   EVIDENCE_LABEL=after-branch E2E_BASE_URL=http://localhost:5173 bun run scripts/evidence/capture-add-words-batch-validation.mts
 */
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const label = process.env.EVIDENCE_LABEL ?? 'after-branch';
const outDir =
	process.env.EVIDENCE_DIR ??
	path.join(repoRoot, 'docs/pr-evidence/add-words-batch-save-2027-01-02', label);
const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';

const MOCK_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'learner-mock@ord.test',
	name: 'Mock Learner (mocked data)',
	selectedLearningLanguage: 'ENGLISH',
	nativeLanguage: 'POLISH',
	accountInitialized: true
};

async function main() {
	await mkdir(outDir, { recursive: true });

	const browser = await chromium.launch();
	const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

	await page.route('**/*', async (route) => {
		const url = route.request().url();
		if (url.includes('/api/v1/auth/me')) {
			return route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify(MOCK_USER)
			});
		}
		if (url.includes('/api/v1/words/ai/fill-gaps')) {
			const payload = JSON.parse(route.request().postData() ?? '{"items":[]}');
			const items = (payload.items ?? []).map((item: { sourceWord: string }) => ({
				inputSourceWord: item.sourceWord,
				sourceWord: item.sourceWord,
				translation: `translation of ${item.sourceWord}`,
				definition: `Definition for ${item.sourceWord}.`,
				type: 'NOUN',
				extraMark: null,
				error: null
			}));
			return route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify({ items })
			});
		}
		if (url.includes('/api/v1/words/batch')) {
			return route.fulfill({ status: 500, body: 'batch save should not run' });
		}
		return route.continue();
	});

	await page.addInitScript((user) => {
		window.localStorage.setItem('ord.auth.token', JSON.stringify({ accessToken: 'mock' }));
		window.sessionStorage.setItem('ord.mock.user', JSON.stringify(user));
	}, MOCK_USER);

	await page.goto(`${baseUrl}/words?modal=capture`, { waitUntil: 'networkidle' });

	const root = page.getByTestId('capture-words-popover-root');
	await root.waitFor({ state: 'visible', timeout: 60_000 });

	await page.getByTestId('capture-words-popover-word-input-0').fill('qatestbook');
	await page.getByTestId('capture-words-popover-word-input-1').fill('qatestapple');
	await page.getByTestId('capture-words-popover-fill-with-ai').click();
	await page.getByTestId('capture-words-popover-translation-input-1').waitFor({ state: 'visible' });

	await page.getByTestId('capture-words-popover-translation-input-1').evaluate((element) => {
		const input = element as HTMLInputElement;
		input.removeAttribute('maxlength');
		input.value = 'a'.repeat(256);
		input.dispatchEvent(new Event('input', { bubbles: true }));
	});

	await page.getByTestId('capture-words-popover-save').click();
	await page
		.getByTestId('capture-words-popover-save-validation-alert')
		.waitFor({ state: 'visible' });
	await page
		.getByTestId('capture-words-popover-translation-field-error-1')
		.waitFor({ state: 'visible' });

	const shotPath = path.join(outDir, '01-inline-translation-validation-1440x900.png');
	await root.screenshot({ path: shotPath });

	await writeFile(
		path.join(outDir, '01-inline-translation-validation-1440x900.legend.txt'),
		[
			'1. Save summary names word 2 and the translation field limit (mocked local stack, not production).',
			'2. Inline error under the translation field for row 2; no generic “Could not save words” panel.'
		].join('\n')
	);

	await browser.close();
	console.log(`Wrote ${shotPath}`);
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
