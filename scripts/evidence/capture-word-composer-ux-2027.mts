/**
 * Evidence for production UX fixes: home word card + session message composer spacing.
 *
 *   EVIDENCE_LABEL=before-main bun run scripts/evidence/capture-word-composer-ux-2027.mts
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-word-composer-ux-2027.mts
 *   python3 scripts/evidence/annotate-from-manifests.py docs/pr-evidence/word-composer-ux-2027-01-02/<label>
 */
import { chromium, type Locator, type Page } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const label = process.env.EVIDENCE_LABEL ?? 'capture';
const outRoot =
	process.env.EVIDENCE_DIR ??
	path.join(process.cwd(), 'docs/pr-evidence/word-composer-ux-2027-01-02', label);
const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';

const CONVERSATION_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const WORD_ID = 'w-perspicacious';

const MOCK_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'evidence-mock@ord.test',
	name: 'Evidence Mock',
	selectedLearningLanguage: 'ENGLISH'
} as const;

const MOCK_WORD = {
	id: WORD_ID,
	sourceWord: 'perspicacious',
	language: 'ENGLISH',
	type: 'ADJECTIVE',
	extraMark: 'FORMAL',
	translation:
		'wnikliwy, bystry, przenikliwy, obdarzony dużą przenikliwością umysłu i zdolnością szybkiego wnioskowania',
	definition: 'Having a ready insight into and understanding of things.',
	bookmarked: false,
	progress: {
		masteryLevel: 1,
		nextReviewAt: new Date().toISOString()
	},
	createdAt: '2027-01-01T10:00:00Z',
	updatedAt: '2027-01-01T10:00:00Z'
};

const MOCK_CONVERSATION = {
	id: CONVERSATION_ID,
	topic: 'Test UX 01.01: What are your favorite winter activities?',
	language: 'ENGLISH',
	proficiencyLevel: 'C1',
	type: 'SMALL_TALK',
	aiTone: 'FRIENDLY',
	aiInterlocutorName: 'Emma',
	aiInterlocutorAvatarId: 'AVATAR_DEFAULT',
	createdAt: '2027-01-01T10:00:00Z',
	updatedAt: '2027-01-01T10:05:00Z',
	messages: [
		{
			sender: 'AI',
			content: 'That sounds wonderful — a fresh snowfall makes a mountain walk feel almost magical.',
			createdAt: '2027-01-01T10:00:00Z',
			learningTips: {
				grammarTips: [],
				vocabularyTips: [
					{
						word: 'a fresh snowfall',
						definition: 'newly fallen snow',
						wordType: 'NOUN',
						exampleSentences: [],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'świeży opad śniegu'
					}
				],
				phraseTips: []
			}
		}
	]
};

const CARD_LEGEND: Record<'before-main' | 'after-branch', string> = {
	'before-main':
		'BEFORE: headword breaks mid-word beside type pills; translation ellipsis with no expand',
	'after-branch':
		'AFTER: headword uses full card width with natural wrap/hyphens; translation clamped with Show more'
};

const COMPOSER_LEGEND: Record<'before-main' | 'after-branch', string> = {
	'before-main': 'BEFORE: composer bottom border flush with viewport — little or no bottom gap',
	'after-branch': 'AFTER: composer has visible bottom spacing including safe-area padding on phones'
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

type FrameSpec = {
	id: number;
	label: string;
	locator: Locator;
};

async function installApiMocks(page: Page) {
	await page.route('**/api/v1/**', async (route) => {
		const request = route.request();
		const apiPath = new URL(request.url()).pathname.replace(/.*\/api\/v1/, '');
		const origin = new URL(page.url()).origin;

		let status = 200;
		let body: unknown = {};

		switch (apiPath) {
			case '/users/me':
			case '/auth/otp-request':
			case '/auth/otp-verify':
				body = MOCK_USER;
				break;
			case '/words':
				body = {
					data: [MOCK_WORD],
					pagination: { page: 0, perPage: 6, totalResults: 1, totalPages: 1 }
				};
				break;
			case '/progress/overview':
				body = {
					xp: { total: 500, today: 12, level: 3, xpIntoLevel: 182, xpForNextLevel: 237 },
					streak: { current: 2, longest: 5, activeToday: true, lastDays: [] },
					mastery: {
						distribution: [0, 1, 0, 0, 0, 0],
						dueToday: 1,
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
			case `/conversations/${CONVERSATION_ID}`:
				body = MOCK_CONVERSATION;
				break;
			case '/conversations/ongoing/user/find-used-phrases':
				body = { usedPhrases: [] };
				break;
			case '/conversations/ongoing/user/suggest-replies':
				body = { replies: [] };
				break;
			default:
				status = 404;
				body = { message: `Unmocked ${apiPath}` };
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

async function composerBottomGapPx(page: Page): Promise<string> {
	return page.evaluate(() => {
		const el = document.querySelector('[data-testid="session-message-composer"]');
		if (!el) return 'n/a';
		const rect = el.getBoundingClientRect();

		return String(Math.round(window.innerHeight - rect.bottom));
	});
}

async function boxClip(
	boxes: Array<{ x: number; y: number; width: number; height: number }>,
	margin: number
) {
	if (boxes.length === 0) return null;
	const left = Math.min(...boxes.map((b) => b.x));
	const top = Math.min(...boxes.map((b) => b.y));
	const right = Math.max(...boxes.map((b) => b.x + b.width));
	const bottom = Math.max(...boxes.map((b) => b.y + b.height));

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
	const manifest: ShotManifest = {
		file,
		viewport: page.viewportSize() ?? { width: 1440, height: 900 },
		clip,
		frames,
		meta
	};
	await writeFile(
		path.join(outDir, `${name}.manifest.json`),
		`${JSON.stringify(manifest, null, 2)}\n`
	);
	console.log(`saved ${path.join(outDir, file)}`);
}

async function captureHomeWordCard(page: Page, outDir: string, viewportTag: string) {
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('landing-v2-page').waitFor({ state: 'visible', timeout: 90_000 });
	const card = page.getByTestId(`landing-v2-recent-word-card-${WORD_ID}`);
	await card.waitFor({ state: 'visible', timeout: 90_000 });
	await card.scrollIntoViewIfNeeded();

	const legendKey = (label === 'before-main' ? 'before-main' : 'after-branch') as
		'before-main' | 'after-branch';

	const specs: FrameSpec[] = [{ id: 1, label: CARD_LEGEND[legendKey], locator: card }];
	const box = await card.boundingBox();
	if (!box) throw new Error('word card missing layout');

	const clip = await boxClip([box], BADGE_MARGIN);
	await shot(page, outDir, `01-home-word-card-${viewportTag}`, clip, specs, {
		label,
		mock: 'yes',
		viewport: viewportTag,
		word: 'perspicacious'
	});
}

async function captureWordsInbox(page: Page, outDir: string, viewportTag: string) {
	await page.goto(`${baseUrl}/words`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('words-inbox-page').waitFor({ state: 'visible', timeout: 90_000 });
	const row = page.getByTestId(`words-inbox-row-${WORD_ID}`);
	await row.waitFor({ state: 'visible', timeout: 60_000 });
	await row.scrollIntoViewIfNeeded();

	const legendKey = (label === 'before-main' ? 'before-main' : 'after-branch') as
		'before-main' | 'after-branch';

	const rowLegend =
		legendKey === 'before-main'
			? 'BEFORE: vocabulary row truncates long headword and translation'
			: 'AFTER: vocabulary row wraps headword and offers Show more on translation';

	const specs: FrameSpec[] = [{ id: 1, label: rowLegend, locator: row }];
	const box = await row.boundingBox();
	if (!box) throw new Error('words row missing layout');

	const clip = await boxClip([box], BADGE_MARGIN);
	await shot(page, outDir, `03-words-inbox-row-${viewportTag}`, clip, specs, {
		label,
		mock: 'yes',
		viewport: viewportTag,
		word: 'perspicacious'
	});
}

async function captureComposer(page: Page, outDir: string, viewportTag: string) {
	await page.goto(`${baseUrl}/conversations/${CONVERSATION_ID}`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('conversation-session-page').waitFor({ state: 'visible', timeout: 90_000 });
	const composer = page.getByTestId('session-message-composer');
	await composer.waitFor({ state: 'visible', timeout: 60_000 });
	await composer.scrollIntoViewIfNeeded();

	const gapPx = await composerBottomGapPx(page);
	const legendKey = (label === 'before-main' ? 'before-main' : 'after-branch') as
		'before-main' | 'after-branch';

	const specs: FrameSpec[] = [
		{
			id: 1,
			label: `${COMPOSER_LEGEND[legendKey]} (gap to viewport bottom: ${gapPx}px)`,
			locator: composer
		}
	];

	const wordsRow = page.getByTestId('words-to-include');
	const boxes = [await composer.boundingBox(), await wordsRow.boundingBox()].filter(
		Boolean
	) as Array<{
		x: number;
		y: number;
		width: number;
		height: number;
	}>;

	const clip = await boxClip(boxes, BADGE_MARGIN);
	await shot(page, outDir, `02-session-composer-${viewportTag}`, clip, specs, {
		label,
		mock: 'yes',
		viewport: viewportTag,
		composerBottomGapPx: gapPx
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
	await captureHomeWordCard(page, outRoot, tag);
	await captureWordsInbox(page, outRoot, tag);
	await captureComposer(page, outRoot, tag);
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
				data: 'mocked',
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
