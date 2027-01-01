/**
 * Evidence for conversation UX audit (summary tab filter + words-to-include layout).
 *
 *   EVIDENCE_LABEL=before-main bun run scripts/evidence/capture-conversation-ux-audit-evidence.mts
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-conversation-ux-audit-evidence.mts
 */
import { chromium, type Locator, type Page } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const label = process.env.EVIDENCE_LABEL ?? 'capture';
const outRoot =
	process.env.EVIDENCE_DIR ??
	path.join(process.cwd(), 'docs/pr-evidence/conversation-ux-audit-2027-01-01', label);
const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';

const CONVERSATION_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

const MOCK_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'evidence-mock@ord.test',
	name: 'Evidence Mock',
	selectedLearningLanguage: 'ENGLISH'
} as const;

/** Inlined so before-main capture works without the branch-only mock module. */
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
			content:
				'That sounds wonderful — a fresh snowfall makes a mountain walk feel almost magical. Did you stop anywhere to take photos or enjoy a warm drink afterward?',
			createdAt: '2027-01-01T10:00:00Z',
			learningTips: {
				grammarTips: [],
				vocabularyTips: [
					{
						word: 'a fresh snowfall',
						definition: 'newly fallen snow',
						wordType: 'NOUN',
						exampleSentences: ['We woke up to **a fresh snowfall**.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'świeży opad śniegu'
					},
					{
						word: 'afterward',
						definition: 'later; after that',
						wordType: 'ADVERB',
						exampleSentences: ['We had cocoa **afterward**.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'potem'
					},
					{
						word: 'warming up with something hot to drink',
						definition: 'getting warm by having a hot beverage',
						wordType: 'PHRASE',
						exampleSentences: ['We ended up **warming up with something hot to drink**.'],
						register: 'COLLOQUIAL',
						nativeLanguageEquivalent: 'ogrzać się czymś gorącym do picia'
					}
				],
				phraseTips: []
			}
		},
		{
			sender: 'USER',
			content:
				'Yes! We took many photo and then we go to a cafe for warming up with something hot to drink.',
			createdAt: '2027-01-01T10:02:00Z',
			analysis: {
				grammar: 58,
				vocabulary: 72,
				naturalness: 60,
				mistakes: [
					{
						phrase: 'many photo',
						correctForm: 'many photos',
						errorType: 'GRAMMAR',
						severity: 'MINOR',
						explanation: 'Use the plural “photos”.'
					},
					{
						phrase: 'we go',
						correctForm: 'we went',
						errorType: 'GRAMMAR',
						severity: 'MODERATE',
						explanation: 'Use the past tense for a finished story.'
					},
					{
						phrase: 'for warming up',
						correctForm: 'to warm up',
						errorType: 'GRAMMAR',
						severity: 'MINOR',
						explanation: '“To warm up” fits better after “went to a cafe”.'
					}
				],
				strengths: [
					{
						phrase: 'a cafe',
						strengthType: 'VOCABULARY',
						explanation: 'Natural place name for the pause.'
					},
					{
						phrase: 'warming up with something hot to drink',
						strengthType: 'VOCABULARY',
						explanation: 'Reuses the phrase from the AI message well.'
					}
				],
				suggestions: [
					{
						phrase: 'We took loads of photos',
						suggestionType: 'VOCABULARY',
						explanation: '“Loads of” sounds a bit more conversational.'
					},
					{
						phrase: 'grabbed a hot chocolate afterward',
						suggestionType: 'STRUCTURE',
						explanation: 'A tighter way to close the anecdote.'
					}
				]
			}
		},
		{
			sender: 'AI',
			content: 'Lovely — those little pauses make the hike memorable.',
			createdAt: '2027-01-01T10:04:00Z',
			learningTips: {
				grammarTips: [],
				vocabularyTips: [
					{
						word: 'memorable',
						definition: 'worth remembering',
						wordType: 'ADJECTIVE',
						exampleSentences: ['It was a **memorable** day.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'niezapomniany'
					}
				],
				phraseTips: []
			}
		}
	]
};

const BADGE_MARGIN = 16;
/** Badges sit above-left of the clip so they do not cover chip text. */
const BADGE_OFFSET = 36;
const BADGE_SIZE = 24;
const BADGE_PADDING = 6;
const BADGE_HEADROOM = BADGE_OFFSET + BADGE_SIZE + BADGE_PADDING;

const WORDS_VIEWPORTS = [
	{ width: 390, height: 844, tag: '390x844' },
	{ width: 680, height: 900, tag: '680x900' },
	{ width: 1440, height: 900, tag: '1440x900' }
] as const;

const WORDS_LEGEND_BEFORE: Record<string, string> = {
	'390x844': 'BEFORE: label + chips wrap to multiple rows — wastes vertical chat space',
	'680x900': 'BEFORE: single wrapped row at this width (baseline height)',
	'1440x900': 'BEFORE: single inline row — desktop baseline height'
};

const WORDS_LEGEND_AFTER_EXPANDED: Record<string, string> = {
	'390x844': 'AFTER expanded: one row — label, horizontal chip scroll, edge fade, collapse control',
	'680x900': 'AFTER expanded: one row; height must stay ≤ BEFORE at this width',
	'1440x900': 'AFTER expanded: one row; height must stay ≤ BEFORE desktop'
};

const WORDS_LEGEND_AFTER_COLLAPSED: Record<string, string> = {
	'390x844': 'AFTER collapsed: one slim header line — suggestions hidden',
	'680x900': 'AFTER collapsed: one slim header line — suggestions hidden',
	'1440x900': 'AFTER collapsed: one slim header line — suggestions hidden'
};

type ShotManifest = {
	file: string;
	viewport: { width: number; height: number };
	clip: { x: number; y: number; width: number; height: number } | null;
	frames: Array<{ id: number; label: string; x: number; y: number; width: number; height: number }>;
	meta: Record<string, string>;
};

type FramePad = number | { top: number; right: number; bottom: number; left: number };

type FrameSpec = {
	id: number;
	label: string;
	locator: Locator;
	pad?: FramePad;
};

function expandPad(pad: FramePad = 6) {
	if (typeof pad === 'number') {
		return { top: pad, right: pad, bottom: pad, left: pad };
	}

	return pad;
}

async function installApiMocks(page: Page) {
	await page.route('**/api/v1/**', async (route) => {
		const request = route.request();
		const apiPath = new URL(request.url()).pathname.replace(/.*\/api\/v1/, '');
		const origin = new URL(page.url()).origin;

		let status = 200;
		let body: unknown = {};

		switch (apiPath) {
			case '/auth/otp-request':
			case '/auth/otp-verify':
			case '/users/me':
				body = MOCK_USER;
				break;
			case `/conversations/${CONVERSATION_ID}`:
				body = MOCK_CONVERSATION;
				break;
			case '/conversations/ongoing/user/find-used-phrases':
				body = { usedPhrases: [] };
				break;
			default:
				status = 404;
				body = { message: `Unmocked ${apiPath}`, status: 404 };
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

async function openMockSession(page: Page) {
	await page.goto(`${baseUrl}/conversations/${CONVERSATION_ID}`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('conversation-session-page').waitFor({ state: 'visible', timeout: 90_000 });
	await page.getByTestId('ai-message-0').waitFor({ state: 'attached', timeout: 90_000 });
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
		const pad = expandPad(spec.pad);
		let x = box.x - pad.left;
		let y = box.y - pad.top;
		const width = box.width + pad.left + pad.right;
		const height = box.height + pad.top + pad.bottom;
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

async function captureSummaryFilterBug(page: Page, outDir: string) {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openMockSession(page);

	await page.getByTestId('session-summary-toggle').click();
	await page.getByTestId('feedback-summary').waitFor({ state: 'visible' });

	await page
		.getByTestId('message-learning-tips-0')
		.getByRole('button', { name: /Open panel|Close panel/i })
		.click();
	await page.getByTestId('feedback-summary-tabs-tab-learning-tips').waitFor({ state: 'visible' });

	await page.getByTestId('feedback-summary-tabs-tab-analysis').click();
	await page.getByTestId('feedback-summary-tabs-tab-analysis').waitFor({ state: 'visible' });

	const reviewTab = page.getByTestId('feedback-summary-tabs-tab-analysis');
	const filterBanner = page.locator('[role="status"]').filter({ hasText: /AI reply|Filter:/i });
	const reviewCategories = page
		.getByRole('group')
		.filter({ has: page.getByRole('button', { name: /^All\b/i }) })
		.first();
	const emptyState = page.getByRole('heading', { name: /Nothing to review yet/i });

	await emptyState.waitFor({ state: 'visible', timeout: 15_000 }).catch(() => undefined);
	await page.waitForTimeout(200);

	const specs: FrameSpec[] = [
		{ id: 1, label: 'Review tab label with total count', locator: reviewTab, pad: 4 },
		{ id: 2, label: 'Leftover AI-reply message filter', locator: filterBanner, pad: 4 },
		{ id: 3, label: 'Empty review list / zero sub-counts', locator: reviewCategories, pad: 4 }
	];

	if (label.startsWith('after')) {
		specs[1] = {
			id: 2,
			label: 'No AI-reply filter banner on Review tab',
			locator: page.getByTestId('feedback-summary-tabs'),
			pad: 4
		};
		specs[2] = {
			id: 3,
			label: 'Review categories and list (All = 7)',
			locator: reviewCategories,
			pad: 8
		};
		await page
			.getByRole('button', { name: /Wrong: many photo/i })
			.first()
			.waitFor({ state: 'visible', timeout: 15_000 });
	} else {
		await filterBanner.waitFor({ state: 'visible', timeout: 10_000 });
		await emptyState.waitFor({ state: 'visible', timeout: 10_000 });
	}

	const boxes: Array<{ x: number; y: number; width: number; height: number }> = [];
	for (const spec of specs) {
		const box = await spec.locator.boundingBox({
			timeout: label.startsWith('after') ? 5_000 : 30_000
		});
		if (box) boxes.push(box);
	}
	const clip = await boxClip(boxes, BADGE_MARGIN);
	await shot(page, outDir, '01-summary-filter-after-tab-switch-1440x900', clip, specs, {
		label,
		issue: 'summary-filter',
		viewport: '1440x900',
		mock: 'yes'
	});
}

async function measureWordsBlockHeight(page: Page): Promise<number> {
	return page.getByTestId('words-to-include').evaluate((el) => {
		const { height } = el.getBoundingClientRect();
		return Math.round(height * 100) / 100;
	});
}

async function captureWordsShot(
	page: Page,
	outDir: string,
	viewportTag: string,
	mode: 'before-expanded' | 'after-expanded' | 'after-collapsed',
	legendBase: string
) {
	const wordsRow = page.getByTestId('words-to-include');
	await wordsRow.scrollIntoViewIfNeeded();
	await wordsRow.waitFor({ state: 'visible', timeout: 60_000 });

	if (mode === 'after-collapsed') {
		const toggle = page.getByTestId('words-to-include-toggle');
		if ((await wordsRow.getAttribute('data-collapsed')) !== 'true') {
			await toggle.click();
			await page.waitForFunction(
				() =>
					document.querySelector('[data-testid="words-to-include"]')?.getAttribute('data-collapsed') ===
					'true',
				undefined,
				{ timeout: 10_000 }
			);
		}
	} else if ((await wordsRow.getAttribute('data-collapsed')) === 'true') {
		await page.getByTestId('words-to-include-toggle').click();
		await page.waitForFunction(
			() =>
				document.querySelector('[data-testid="words-to-include"]')?.getAttribute('data-collapsed') ===
				'false',
			undefined,
			{ timeout: 10_000 }
		);
	}

	await page.waitForTimeout(120);

	const blockHeightPx = await measureWordsBlockHeight(page);
	const frameLabel = `${legendBase} — block height ${blockHeightPx}px`;

	const specs: FrameSpec[] = [
		{
			id: 1,
			label: frameLabel,
			locator: wordsRow,
			pad: { top: 4, right: 8, bottom: 4, left: 8 }
		}
	];

	const box = await wordsRow.boundingBox();
	if (!box) throw new Error('words-to-include missing layout box');

	const clip = await boxClip([box], BADGE_MARGIN);
	const fileBase = `02-words-to-include-${viewportTag}-${mode}`;
	await shot(page, outDir, fileBase, clip, specs, {
		label,
		issue: 'words-layout',
		viewport: viewportTag,
		mode,
		blockHeightPx: String(blockHeightPx),
		mock: 'yes'
	});

	return blockHeightPx;
}

async function captureWordsLayout(
	page: Page,
	outDir: string,
	width: number,
	height: number,
	isBeforeMain: boolean
) {
	await page.setViewportSize({ width, height });
	await openMockSession(page);

	const tag = `${width}x${height}`;

	if (isBeforeMain) {
		await captureWordsShot(page, outDir, tag, 'before-expanded', WORDS_LEGEND_BEFORE[tag] ?? tag);
		return;
	}

	await captureWordsShot(
		page,
		outDir,
		tag,
		'after-expanded',
		WORDS_LEGEND_AFTER_EXPANDED[tag] ?? tag
	);

	// Fresh navigation: collapse toggle + clip screenshots can detach the target in Chromium.
	await openMockSession(page);
	await captureWordsShot(
		page,
		outDir,
		tag,
		'after-collapsed',
		WORDS_LEGEND_AFTER_COLLAPSED[tag] ?? tag
	);
}

async function main() {
	await mkdir(outRoot, { recursive: true });

	const browser = await chromium.launch();

	const isBeforeMain = label === 'before-main';
	const captureWordsOnly = process.env.WORDS_EVIDENCE_ONLY === '1';

	const jobs: Array<(page: Page) => Promise<void>> = [];

	if (!captureWordsOnly) {
		jobs.push((page) => captureSummaryFilterBug(page, outRoot));
	}

	for (const viewport of WORDS_VIEWPORTS) {
		jobs.push((page) =>
			captureWordsLayout(page, outRoot, viewport.width, viewport.height, isBeforeMain)
		);
	}

	for (const job of jobs) {
		const context = await browser.newContext({
			colorScheme: 'light',
			reducedMotion: 'reduce',
			deviceScaleFactor: 1
		});

		await context.addInitScript((user) => {
			localStorage.setItem('ord_app_user', JSON.stringify(user));
		}, MOCK_USER);

		const page = await context.newPage();
		await installApiMocks(page);
		await job(page);
		await context.close();
	}

	await browser.close();
	console.log(`done → ${outRoot}`);
}

await main();
