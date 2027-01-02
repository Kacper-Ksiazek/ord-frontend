/**
 * Add-words batch validation evidence (mocked API — not production).
 *
 *   EVIDENCE_LABEL=after-branch PUBLIC_API_URL=http://localhost:8080 E2E_BASE_URL=http://localhost:5173 \
 *     bun run scripts/evidence/capture-add-words-batch-validation.mts
 */
import { chromium, type BrowserContext, type Page, type Route } from 'playwright';
import { expect } from '@playwright/test';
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

const MOCK_OVERLAY = ['mocked local API — not production'];

type InboxWord = {
	id: string;
	sourceWord: string;
	translation: string;
	definition: string;
	type: string;
	language: string;
	createdAt: string;
};

const state = {
	inboxWords: [] as InboxWord[],
	overviewTotal: 0,
	batchRequestCount: 0
};

type Frame = { id: number; label: string; locator: string };

async function writeManifest(
	file: string,
	page: Page,
	frames: Frame[],
	legend: string[],
	overlay: string[] = MOCK_OVERLAY
) {
	const manifestFrames: Array<{
		id: number;
		label: string;
		x: number;
		y: number;
		width: number;
		height: number;
	}> = [];

	for (const frame of frames) {
		const el = page.locator(frame.locator).first();
		const visible = await el.isVisible().catch(() => false);
		if (!visible) continue;
		const box = await el.boundingBox();
		if (!box) continue;
		manifestFrames.push({
			id: frame.id,
			label: frame.label,
			x: box.x,
			y: box.y,
			width: box.width,
			height: box.height
		});
	}

	await writeFile(
		path.join(outDir, `${file}.manifest.json`),
		`${JSON.stringify({ file: `${file}.png`, frames: manifestFrames, legend, overlay }, null, '\t')}\n`
	);
}

async function shot(page: Page, name: string, frames: Frame[], legend: string[], fullPage = false) {
	const file = `${name}.png`;
	await page.screenshot({ path: path.join(outDir, file), fullPage });
	await writeManifest(name, page, frames, legend, MOCK_OVERLAY);
	console.log(`saved ${path.join(outDir, file)}`);
}

async function seedAuth(context: BrowserContext) {
	await context.addInitScript(
		({ user }) => {
			localStorage.setItem('ord_app_user', JSON.stringify(user));
		},
		{ user: MOCK_USER }
	);
}

async function installApiMocks(page: Page) {
	await page.route('**/api/v1/**', async (route: Route) => {
		const request = route.request();
		const pathname = new URL(request.url()).pathname;
		const apiPath = pathname.replace(/.*\/api\/v1/, '');
		const origin = new URL(page.url() || baseUrl).origin;
		const headers: Record<string, string> = {
			'access-control-allow-origin': origin,
			'access-control-allow-credentials': 'true',
			'access-control-allow-methods': 'GET,PUT,POST,PATCH,DELETE,OPTIONS',
			'access-control-allow-headers': 'Content-Type, Authorization'
		};

		if (request.method() === 'OPTIONS') {
			await route.fulfill({ status: 204, headers });
			return;
		}

		let status = 200;
		let body: unknown = {};

		if (apiPath === '/users/me') {
			body = { ...MOCK_USER, isAccountInitialized: true, timezone: 'Europe/Warsaw' };
		} else if (apiPath === '/language-proficiencies') {
			body = { ENGLISH: 'B1' };
		} else if (apiPath === '/banks') {
			body = [];
		} else if (apiPath.startsWith('/words/overview')) {
			body = { total: state.overviewTotal, bookmarked: 0 };
		} else if (apiPath.startsWith('/words/batch') && request.method() === 'POST') {
			state.batchRequestCount += 1;
			const payload = request.postDataJSON() as {
				words: { sourceWord: string; translation: string }[];
			};
			const created = (payload.words ?? []).map((word, index) => {
				const id = `mock-word-${state.inboxWords.length + index + 1}`;
				return {
					id,
					sourceWord: word.sourceWord,
					translation: word.translation,
					definition: `Definition for ${word.sourceWord}.`,
					type: 'NOUN',
					language: 'ENGLISH',
					createdAt: new Date().toISOString()
				} satisfies InboxWord;
			});
			state.inboxWords.push(...created);
			state.overviewTotal = state.inboxWords.length;
			body = created;
			status = 201;
		} else if (apiPath === '/words/ai/fill-gaps' && request.method() === 'POST') {
			const payload = request.postDataJSON() as { items: { sourceWord: string }[] };
			body = {
				items: (payload.items ?? []).map((item) => ({
					inputSourceWord: item.sourceWord,
					sourceWord: item.sourceWord,
					translation: `translation of ${item.sourceWord}`,
					definition: `Definition for ${item.sourceWord}.`,
					type: 'NOUN',
					extraMark: null,
					error: null
				}))
			};
		} else if ((apiPath === '/words' || apiPath === '/words/') && request.method() === 'GET') {
			body = {
				data: state.inboxWords,
				pagination: {
					page: 0,
					perPage: 6,
					totalResults: state.inboxWords.length,
					totalPages: state.inboxWords.length > 0 ? 1 : 0
				}
			};
		} else if (apiPath === '/words/search' && request.method() === 'POST') {
			body = {
				data: state.inboxWords,
				pagination: {
					page: 0,
					perPage: 6,
					totalResults: state.inboxWords.length,
					totalPages: state.inboxWords.length > 0 ? 1 : 0
				}
			};
		} else if (apiPath === '/progress/overview') {
			body = {
				xp: { total: 100, today: 0, level: 2, xpIntoLevel: 10, xpForNextLevel: 200 },
				streak: { current: 0, longest: 0, activeToday: false, lastDays: [] },
				mastery: {
					distribution: [0, 0, 0, 0, 0, 0],
					dueToday: 0,
					masteredTotal: 0,
					masteredThisWeek: 0
				},
				achievements: []
			};
		} else if (apiPath === '/progress/events') {
			body = { data: [], pagination: { page: 0, perPage: 5, totalResults: 0, totalPages: 0 } };
		} else {
			body = {};
		}

		await route.fulfill({
			status,
			headers,
			contentType: 'application/json',
			body: JSON.stringify(body)
		});
	});
}

async function clearCaptureDraft(page: Page) {
	await page.evaluate(() => {
		for (const key of Object.keys(localStorage)) {
			if (key.startsWith('capture_words_draft_')) {
				localStorage.removeItem(key);
			}
		}
	});
}

async function openWordsCapture(page: Page) {
	await page.goto(`${baseUrl}/words`, { waitUntil: 'domcontentloaded' });
	await clearCaptureDraft(page);
	await page.reload({ waitUntil: 'domcontentloaded' });
	await page.getByTestId('words-inbox-page').waitFor({ state: 'visible', timeout: 60_000 });
	const menuButton = page.getByRole('button', { name: /open menu/i });
	if (await menuButton.isVisible().catch(() => false)) {
		if ((await menuButton.getAttribute('aria-expanded')) !== 'true') {
			await menuButton.click();
		}
	}
	await page.getByTestId('sidebar-capture-words').click();
	await page.getByTestId('capture-words-popover').waitFor({ state: 'visible', timeout: 30_000 });
}

async function fillTwoRowsWithAi(page: Page) {
	await page.getByTestId('capture-words-popover-word-input-0').fill('qatestbook');
	await page.getByRole('button', { name: 'Add more' }).click();
	await page.getByTestId('capture-words-popover-word-input-1').waitFor({ state: 'visible' });
	await page.getByTestId('capture-words-popover-word-input-1').fill('qatestapple');
	await page.getByTestId('capture-words-popover-fill-with-ai').click();
	await page
		.getByTestId('capture-words-popover-fill-row-overlay')
		.waitFor({ state: 'detached', timeout: 30_000 })
		.catch(() => undefined);
	await expect(page.getByTestId('capture-words-popover-translation-input-0')).not.toHaveValue('', {
		timeout: 30_000
	});
	await expect(page.getByTestId('capture-words-popover-translation-input-1')).not.toHaveValue('', {
		timeout: 30_000
	});
}

async function captureValidationState(page: Page, viewportName: string) {
	state.batchRequestCount = 0;
	state.inboxWords = [];
	state.overviewTotal = 0;

	await openWordsCapture(page);
	await fillTwoRowsWithAi(page);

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

	if (state.batchRequestCount !== 0) {
		throw new Error(`Expected no batch save request, got ${state.batchRequestCount}`);
	}

	await shot(
		page,
		`01-inline-validation-${viewportName}`,
		[
			{
				id: 1,
				label: 'Save summary lists row 2 and the 255-character translation limit',
				locator: '[data-testid="capture-words-popover-save-validation-alert"]'
			},
			{
				id: 2,
				label: 'Inline error under translation on row 2 (no generic save-failure panel)',
				locator: '[data-testid="capture-words-popover-translation-field-error-1"]'
			}
		],
		[
			'1. Validation summary names word 2 and the 255-character API limit before any network save.',
			'2. Per-field message under the translation input; batch endpoint was not called (mocked stack).'
		]
	);
}

async function captureInboxUnchanged(page: Page, viewportName: string) {
	await page.goto(`${baseUrl}/words`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('words-inbox-page').waitFor({ state: 'visible', timeout: 60_000 });
	if ((await page.getByText('qatestbook').count()) > 0) {
		throw new Error('qatestbook appeared in inbox after a blocked batch save');
	}

	await shot(
		page,
		`02-inbox-unchanged-after-failed-save-${viewportName}`,
		[
			{
				id: 1,
				label: 'Empty inbox message — no qatestbook / qatestapple after validation blocked the save',
				locator: '[data-testid="words-inbox-page"]'
			}
		],
		[
			'1. Inbox still empty: client-side validation ran before POST /api/v1/words/batch (mock recorded zero batch calls).',
			'2. No partial save — unlike production BEFORE, qatestbook does not appear after a failed batch attempt.'
		]
	);
}

async function captureSuccessPath(page: Page, viewportName: string) {
	state.batchRequestCount = 0;
	state.inboxWords = [];
	state.overviewTotal = 0;

	await openWordsCapture(page);
	await fillTwoRowsWithAi(page);
	await page.getByTestId('capture-words-popover-save').click();

	try {
		await page.getByTestId('capture-words-popover').waitFor({ state: 'hidden', timeout: 60_000 });
	} catch {
		const saveError = await page
			.getByTestId('capture-words-popover-save-error')
			.textContent()
			.catch(() => null);
		const validationAlert = await page
			.getByTestId('capture-words-popover-save-validation-alert')
			.textContent()
			.catch(() => null);
		throw new Error(
			`Save did not close popover (batch calls=${state.batchRequestCount}). saveError=${saveError ?? '—'} validation=${validationAlert ?? '—'}`
		);
	}

	if (state.batchRequestCount !== 1) {
		throw new Error(`Expected exactly one batch save, got ${state.batchRequestCount}`);
	}

	await page.getByTestId('words-inbox-list').waitFor({ state: 'visible', timeout: 30_000 });
	await expect(
		page.getByTestId('words-inbox-list').getByText('qatestbook', { exact: true })
	).toBeVisible();
	await expect(
		page.getByTestId('words-inbox-list').getByText('qatestapple', { exact: true })
	).toBeVisible();

	await shot(
		page,
		`03-success-batch-save-${viewportName}`,
		[
			{
				id: 1,
				label: 'Both words saved atomically via POST /api/v1/words/batch (mocked)',
				locator: '[data-testid="words-inbox-list"]'
			},
			{
				id: 2,
				label: 'Popover closed after save success',
				locator: '[data-testid="words-inbox-page"]'
			}
		],
		[
			'1. Valid two-row batch reached the mocked batch endpoint once and both rows appear in the inbox.',
			'2. Word count updated after a successful atomic save.'
		]
	);
}

async function runViewport(
	browser: Awaited<ReturnType<typeof chromium.launch>>,
	viewport: { width: number; height: number },
	viewportName: string
) {
	const validationContext = await browser.newContext({ viewport });
	await seedAuth(validationContext);
	const validationPage = await validationContext.newPage();
	await installApiMocks(validationPage);
	await captureValidationState(validationPage, viewportName);
	await captureInboxUnchanged(validationPage, viewportName);
	await validationContext.close();

	const successContext = await browser.newContext({ viewport });
	await seedAuth(successContext);
	const successPage = await successContext.newPage();
	await installApiMocks(successPage);
	await captureSuccessPath(successPage, viewportName);
	await successContext.close();
}

async function main() {
	await mkdir(outDir, { recursive: true });

	const browser = await chromium.launch();

	await runViewport(browser, { width: 1440, height: 900 }, '1440x900');
	await runViewport(browser, { width: 390, height: 844 }, '390x844');

	await browser.close();
	console.log(`Evidence written to ${outDir}`);
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
