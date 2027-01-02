/**
 * Evidence for delete-word vocabulary feature.
 *
 * BEFORE (main): EVIDENCE_LABEL=before-main bun run scripts/evidence/capture-delete-word-vocabulary.mts
 * AFTER (branch): EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-delete-word-vocabulary.mts
 */
import { chromium, type Locator, type Page } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const label = process.env.EVIDENCE_LABEL ?? 'after-branch';
const outRoot =
	process.env.EVIDENCE_DIR ??
	path.join(process.cwd(), 'docs/pr-evidence/delete-word-vocabulary', label);
const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';

const WORD_ID = 'a0b1c2d3-e4f5-4786-a789-0abcdef12345';
const MOCK_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'evidence-mock@ord.test',
	name: 'Evidence Mock',
	selectedLearningLanguage: 'ENGLISH'
} as const;

const MOCK_WORD = {
	id: WORD_ID,
	sourceWord: 'ephemeral',
	language: 'ENGLISH',
	type: 'ADJECTIVE',
	translation: 'short-lived, fleeting',
	definition: 'Lasting for a very short time.',
	bookmarked: false,
	details: {
		useCases: ['Describing moments or trends'],
		synonyms: ['fleeting', 'transient'],
		antonyms: ['lasting'],
		commonMistakes: [],
		exampleSentences: [
			{
				context: 'conversation',
				sentence: 'The beauty of cherry blossoms is *ephemeral*.',
				translation: 'Piękno kwiatów wiśni jest *przemijające*.'
			}
		],
		collocations: [{ phrase: 'ephemeral joy', translation: 'ulotna radość' }]
	},
	progress: { masteryLevel: 2, nextReviewAt: new Date().toISOString() },
	createdAt: '2027-01-02T10:00:00Z',
	updatedAt: '2027-01-02T10:00:00Z'
};

const BADGE_MARGIN = 12;
const BADGE_OFFSET = 36;
const BADGE_SIZE = 24;
const BADGE_PADDING = 6;
const BADGE_HEADROOM = BADGE_OFFSET + BADGE_SIZE + BADGE_PADDING;

type ShotManifest = {
	file: string;
	viewport: { width: number; height: number };
	clip: { x: number; y: number; width: number; height: number } | null;
	frames: Array<{ id: number; label: string; x: number; y: number; width: number; height: number }>;
	meta: Record<string, string>;
};

type FrameSpec = { id: number; label: string; locator: Locator };

function wordListBody(deleted: boolean) {
	return {
		data: deleted ? [] : [MOCK_WORD],
		pagination: { page: 0, perPage: 50, totalResults: deleted ? 0 : 1, totalPages: 1 }
	};
}

async function installApiMocks(page: Page) {
	let wordDeleted = false;

	await page.route('**/api/v1/**', async (route) => {
		const request = route.request();
		const apiPath = new URL(request.url()).pathname.replace(/.*\/api\/v1/, '');
		const origin = new URL(page.url()).origin;
		const method = request.method();

		let status = 200;
		let body: unknown = {};

		if (method === 'DELETE' && apiPath === `/words/${WORD_ID}`) {
			wordDeleted = true;
			body = null;
			await route.fulfill({
				status: 200,
				headers: {
					'access-control-allow-origin': origin,
					'access-control-allow-credentials': 'true'
				},
				body: ''
			});

			return;
		}

		switch (apiPath) {
			case '/users/me':
			case '/auth/otp-request':
			case '/auth/otp-verify':
				body = MOCK_USER;
				break;
			case '/words':
				body = wordListBody(wordDeleted);
				break;
			case '/words/search':
				body = wordListBody(wordDeleted);
				break;
			case '/words/overview':
				body = { total: wordDeleted ? 0 : 1, bookmarkedCount: 0 };
				break;
			case `/words/${WORD_ID}`:
				status = wordDeleted ? 404 : 200;
				body = wordDeleted ? { message: 'Not found' } : MOCK_WORD;
				break;
			case '/progress/overview':
				body = {
					xp: { total: 120, today: 5, level: 2, xpIntoLevel: 40, xpForNextLevel: 80 },
					streak: { current: 1, longest: 3, activeToday: true, lastDays: [] },
					mastery: {
						distribution: [0, 1, 0, 0, 0, 0],
						dueToday: 0,
						masteredTotal: 0,
						masteredThisWeek: 0
					},
					achievements: []
				};
				break;
			case '/progress/events':
				body = { data: [], pagination: { page: 0, perPage: 5, totalResults: 0, totalPages: 0 } };
				break;
			case '/language-proficiencies':
				body = { ENGLISH: 'B2' };
				break;
			case '/banks':
				body = [];
				break;
			default:
				status = 404;
				body = { message: `Unmocked ${method} ${apiPath}` };
		}

		await route.fulfill({
			status,
			headers: {
				'access-control-allow-origin': origin,
				'access-control-allow-credentials': 'true',
				'content-type': 'application/json'
			},
			body: JSON.stringify(body)
		});
	});
}

async function boxClip(boxes: Array<{ x: number; y: number; width: number; height: number }>) {
	if (boxes.length === 0) return null;
	const left = Math.min(...boxes.map((b) => b.x));
	const top = Math.min(...boxes.map((b) => b.y));
	const right = Math.max(...boxes.map((b) => b.x + b.width));
	const bottom = Math.max(...boxes.map((b) => b.y + b.height));
	const margin = BADGE_MARGIN;

	return {
		x: Math.max(0, left - margin - BADGE_PADDING),
		y: Math.max(0, top - margin - BADGE_HEADROOM),
		width: right - left + margin * 2 + BADGE_PADDING * 2,
		height: bottom - top + margin * 2 + BADGE_HEADROOM + BADGE_PADDING
	};
}

async function collectFrames(
	clip: ShotManifest['clip'],
	specs: FrameSpec[]
): Promise<ShotManifest['frames']> {
	const frames: ShotManifest['frames'] = [];
	for (const spec of specs) {
		const box = await spec.locator.boundingBox();
		if (!box) continue;
		let x = box.x - 6;
		let y = box.y - 6;
		const width = box.width + 12;
		const height = box.height + 12;
		if (clip) {
			x -= clip.x;
			y -= clip.y;
		}
		frames.push({ id: spec.id, label: spec.label, x, y, width, height });
	}

	return frames;
}

async function shot(
	page: Page,
	outDir: string,
	name: string,
	clip: ShotManifest['clip'],
	frameSpecs: FrameSpec[],
	meta: Record<string, string>
) {
	const frames = await collectFrames(clip, frameSpecs);
	const file = `${name}.png`;
	await page.screenshot({ path: path.join(outDir, file), clip: clip ?? undefined });
	await writeFile(
		path.join(outDir, `${name}.manifest.json`),
		`${JSON.stringify({ file, viewport: page.viewportSize() ?? { width: 1440, height: 900 }, clip, frames, meta }, null, 2)}\n`
	);
	console.log(`saved ${path.join(outDir, file)}`);
}

async function openWordDetail(page: Page) {
	await page.goto(`${baseUrl}/words?wordId=${WORD_ID}`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('words-inbox-page').waitFor({ state: 'visible', timeout: 90_000 });
	await page.getByTestId('words-inbox-detail-panel').waitFor({ state: 'visible', timeout: 60_000 });
}

async function captureDetailHeader(page: Page, outDir: string, viewportTag: string) {
	await openWordDetail(page);
	const header = page.getByTestId('words-inbox-detail-panel').locator('h2').first();
	await header.waitFor({ state: 'visible' });
	const headerActions = page.getByTestId('words-inbox-detail-panel').locator('> div').first();

	const isBefore = label === 'before-main';
	const specs: FrameSpec[] = [
		{
			id: 1,
			label: isBefore
				? 'BEFORE: word detail header has bookmark and close only — no delete control'
				: 'AFTER: delete control (trash) added beside close in word detail header',
			locator: headerActions
		}
	];

	const deleteBtn = page.getByTestId('words-inbox-detail-delete');
	if (!isBefore) {
		specs.push({
			id: 2,
			label: 'AFTER: delete button uses danger styling in the detail chrome',
			locator: deleteBtn
		});
	}

	const boxes = (
		await Promise.all([headerActions.boundingBox(), !isBefore ? deleteBtn.boundingBox() : null])
	).filter(Boolean) as Array<{ x: number; y: number; width: number; height: number }>;

	const clip = await boxClip(boxes);
	await shot(page, outDir, `01-word-detail-header-${viewportTag}`, clip, specs, {
		label,
		mock: 'yes',
		viewport: viewportTag,
		word: MOCK_WORD.sourceWord
	});
}

async function captureDeleteFlow(page: Page, outDir: string, viewportTag: string) {
	if (label === 'before-main') return;

	await openWordDetail(page);
	await page.getByTestId('words-inbox-detail-delete').click();
	const dialog = page.getByTestId('words-delete-confirm-dialog');
	await dialog.waitFor({ state: 'visible' });

	const specsDialog: FrameSpec[] = [
		{
			id: 1,
			label: 'AFTER: confirmation dialog before permanent delete',
			locator: dialog
		}
	];
	const dialogBox = await dialog.boundingBox();
	const clipDialog = dialogBox ? await boxClip([dialogBox]) : null;
	await shot(page, outDir, `02-delete-confirm-dialog-${viewportTag}`, clipDialog, specsDialog, {
		label,
		mock: 'yes',
		viewport: viewportTag
	});

	await page.getByTestId('words-delete-confirm-button').click();
	await dialog.waitFor({ state: 'hidden', timeout: 15_000 });
	await page.getByTestId('words-inbox-detail-panel').waitFor({ state: 'hidden', timeout: 15_000 });

	const empty = page.getByTestId('words-inbox-page').getByText('No words yet');
	await empty.waitFor({ state: 'visible', timeout: 15_000 });

	const specsEmpty: FrameSpec[] = [
		{
			id: 1,
			label: 'AFTER: word removed from list; empty state after successful delete',
			locator: empty
		}
	];
	const emptyBox = await empty.boundingBox();
	const clipEmpty = emptyBox ? await boxClip([emptyBox]) : null;
	await shot(page, outDir, `03-list-after-delete-${viewportTag}`, clipEmpty, specsEmpty, {
		label,
		mock: 'yes',
		viewport: viewportTag
	});
}

async function runViewport(width: number, height: number) {
	const tag = `${width}x${height}`;
	const browser = await chromium.launch();
	const context = await browser.newContext({
		viewport: { width, height },
		colorScheme: 'light',
		deviceScaleFactor: 1,
		isMobile: width < 768,
		hasTouch: width < 768
	});

	await context.addInitScript((user) => {
		localStorage.setItem('ord_app_user', JSON.stringify(user));
	}, MOCK_USER);

	const page = await context.newPage();
	await installApiMocks(page);
	await captureDetailHeader(page, outRoot, tag);
	await captureDeleteFlow(page, outRoot, tag);
	await browser.close();
}

async function main() {
	await mkdir(outRoot, { recursive: true });

	for (const viewport of [
		{ width: 390, height: 844 },
		{ width: 1440, height: 900 }
	]) {
		await runViewport(viewport.width, viewport.height);
	}

	await writeFile(
		path.join(outRoot, 'meta.json'),
		`${JSON.stringify(
			{
				label,
				baseUrl,
				data: 'mocked (local Playwright + route mocks)',
				word: MOCK_WORD.sourceWord,
				viewports: ['390x844', '1440x900'],
				theme: 'light',
				capturedAt: new Date().toISOString()
			},
			null,
			2
		)}\n`
	);

	console.log(`done → ${outRoot}`);
}

await main();
