/**
 * Evidence for QA UI fixes #1–3 (show-more clamp, bank filter menu, send aria-label).
 *
 *   EVIDENCE_LABEL=before-main bun run scripts/evidence/capture-qa-ui-fixes-1-3.mts
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-qa-ui-fixes-1-3.mts
 *   python3 scripts/evidence/annotate-from-manifests.py docs/pr-evidence/qa-ui-fixes-1-3/<label>
 */
import { chromium, type Locator, type Page } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const label = process.env.EVIDENCE_LABEL ?? 'capture';
const outRoot =
	process.env.EVIDENCE_DIR ?? path.join(process.cwd(), 'docs/pr-evidence/qa-ui-fixes-1-3', label);
const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';

const CONVERSATION_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
/** Fits ~2 lines at 1440px but trips the old length>60 heuristic on main. */
const WORD_VISIBLE_ID = 'w-verbatim-visible';
const WORD_CLAMPED_ID = 'w-long-clamped';

const MOCK_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'evidence-mock@ord.test',
	name: 'Evidence Mock',
	selectedLearningLanguage: 'ENGLISH'
} as const;

const MOCK_WORDS = [
	{
		id: WORD_VISIBLE_ID,
		sourceWord: 'verbatim',
		language: 'ENGLISH',
		type: 'ADVERB',
		extraMark: null,
		translation: 'dosłownie, słowo w słowo, wiernie oddając treść oryginału bez zmian',
		definition: 'Using exactly the same words as were originally said or written.',
		bookmarked: false,
		progress: { masteryLevel: 2, nextReviewAt: new Date().toISOString() },
		bank: {
			id: 'bank-legal',
			name: 'Legal & Formal',
			bankGroup: { name: 'Themes', color: '#7c3aed' }
		},
		createdAt: '2027-01-02T10:00:00Z',
		updatedAt: '2027-01-02T10:00:00Z'
	},
	{
		id: WORD_CLAMPED_ID,
		sourceWord: 'contingency',
		language: 'ENGLISH',
		type: 'NOUN',
		extraMark: 'FORMAL',
		translation:
			'zdarzenie losowe, okoliczność przypadkowa, sytuacja nieprzewidziana wymagająca szybkiej reakcji i elastycznego planowania awaryjnego oraz koordynacji wielu interesariuszy w krótkim czasie, gdy trzeba jednocześnie dbać o bezpieczeństwo ludzi, ciągłość działania organizacji i zgodność z procedurami',
		definition:
			'A future event or circumstance which is possible but cannot be predicted with certainty.',
		bookmarked: false,
		progress: { masteryLevel: 1, nextReviewAt: new Date().toISOString() },
		bank: {
			id: 'bank-business',
			name: 'Business English vocabulary pack',
			bankGroup: { name: 'Themes', color: '#2563eb' }
		},
		createdAt: '2027-01-01T10:00:00Z',
		updatedAt: '2027-01-01T10:00:00Z'
	}
];

/** Realistic catalog names; last entry is an explicit stress label for wrap/width. */
const MOCK_BANKS = [
	{
		id: 'bank-legal',
		name: 'Legal & Formal',
		bankGroup: { name: 'Themes', color: '#7c3aed' }
	},
	{
		id: 'bank-business',
		name: 'Business English',
		bankGroup: { name: 'Themes', color: '#2563eb' }
	},
	{
		id: 'bank-everyday',
		name: 'Everyday Vocabulary',
		bankGroup: { name: 'Themes', color: '#ea580c' }
	},
	{
		id: 'bank-stress',
		name:
			'International negotiations and cross-cultural business presentations workshop pack (stress label)',
		bankGroup: { name: 'Themes', color: '#0d9488' }
	}
];

const MOCK_CONVERSATION = {
	id: CONVERSATION_ID,
	topic: 'TEST QA 2026-12-20',
	language: 'ENGLISH',
	proficiencyLevel: 'C1',
	type: 'SMALL_TALK',
	aiTone: 'FRIENDLY',
	aiInterlocutorName: 'Emma',
	aiInterlocutorAvatarId: 'AVATAR_DEFAULT',
	createdAt: '2026-12-20T10:00:00Z',
	updatedAt: '2026-12-20T10:05:00Z',
	messages: [
		{
			sender: 'AI',
			content: "Hey! How's your day going so far? Anything fun or interesting on your mind?",
			createdAt: '2026-12-20T10:00:00Z',
			learningTips: {
				grammarTips: [],
				vocabularyTips: [
					{ word: 'interesting', definition: 'holding attention', wordType: 'ADJECTIVE' }
				],
				phraseTips: []
			}
		}
	]
};

const LEGEND = {
	'before-main': {
		showMore:
			'BEFORE: Show more on verbatim although the Polish translation is fully visible (no clamp)',
		bankMenu: 'BEFORE: Bank filter menu extends past the trigger and column edge (~33px overhang)',
		a11y: 'BEFORE: Send icon button has no accessible name in the accessibility tree'
	},
	'after-branch': {
		showMore: 'AFTER: No Show more when the Polish translation already fits (verbatim row)',
		showMoreLongCollapsed:
			'AFTER: Long translation stays clamped with Show more (contingency row, mocked)',
		showMoreLongExpanded:
			'AFTER: Show more expands translation in place; Show less visible; detail panel still closed',
		bankMenu:
			'AFTER: Bank menu ≥ trigger width, realistic labels wrap (incl. stress label), stays inside column',
		a11y: 'AFTER: Send button exposes localized aria-label (Send message / Wyślij wiadomość / …)'
	}
} as const;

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

function legendKey(): keyof typeof LEGEND {
	return (label === 'before-main' ? 'before-main' : 'after-branch') as keyof typeof LEGEND;
}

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
					data: MOCK_WORDS,
					pagination: { page: 0, perPage: 50, totalResults: MOCK_WORDS.length, totalPages: 1 }
				};
				break;
			case '/words/overview':
				body = { bookmarkedCount: 27, totalWords: MOCK_WORDS.length };
				break;
			case '/banks':
				body = MOCK_BANKS;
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
			case '/language-proficiencies':
				body = { ENGLISH: 'B2' };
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
	await page.screenshot({
		path: path.join(outDir, file),
		clip: clip ?? undefined,
		timeout: 60_000
	});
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

async function captureShowMoreRow(page: Page, outDir: string, viewportTag: string) {
	await page.goto(`${baseUrl}/words`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('words-inbox-page').waitFor({ state: 'visible', timeout: 90_000 });
	const row = page.getByTestId(`words-inbox-row-${WORD_VISIBLE_ID}`);
	await row.waitFor({ state: 'visible', timeout: 60_000 });
	await row.scrollIntoViewIfNeeded();

	const key = legendKey();
	const specs: FrameSpec[] = [{ id: 1, label: LEGEND[key].showMore, locator: row }];
	const box = await row.boundingBox();
	if (!box) throw new Error('verbatim row missing layout');

	const clip = await boxClip([box], BADGE_MARGIN);
	await shot(page, outDir, `01-words-show-more-${viewportTag}`, clip, specs, {
		label,
		mock: 'yes',
		viewport: viewportTag,
		word: 'verbatim'
	});
}

async function captureBankDropdown(page: Page, outDir: string, viewportTag: string) {
	await page.goto(`${baseUrl}/words`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('words-inbox-page').waitFor({ state: 'visible', timeout: 90_000 });

	const bankTrigger = page.getByTestId('words-inbox-filter-bank');
	await bankTrigger.waitFor({ state: 'visible', timeout: 60_000 });
	await bankTrigger.click();

	const menuPanel = page.getByRole('menu');
	await menuPanel.waitFor({ state: 'visible', timeout: 15_000 });

	const key = legendKey();
	const triggerBox = await bankTrigger.boundingBox();
	const menuBox = await menuPanel.boundingBox();
	if (!triggerBox || !menuBox) throw new Error('bank dropdown missing layout');

	const clip = await boxClip([triggerBox, menuBox], BADGE_MARGIN);
	const specs: FrameSpec[] = [{ id: 1, label: LEGEND[key].bankMenu, locator: menuPanel }];
	await shot(page, outDir, `02-words-bank-dropdown-${viewportTag}`, clip, specs, {
		label,
		mock: 'yes',
		viewport: viewportTag
	});

	await page.keyboard.press('Escape');
}

async function captureShowMoreLong(page: Page, outDir: string, viewportTag: string) {
	if (label !== 'after-branch') {
		return;
	}

	await page.goto(`${baseUrl}/words`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('words-inbox-page').waitFor({ state: 'visible', timeout: 90_000 });

	const row = page.getByTestId(`words-inbox-row-${WORD_CLAMPED_ID}`);
	await row.waitFor({ state: 'visible', timeout: 60_000 });
	await row.scrollIntoViewIfNeeded();

	const toggle = row.getByTestId('words-inbox-clamped-translation-toggle');
	await toggle.waitFor({ state: 'visible', timeout: 30_000 });

	const key = legendKey();
	let box = await row.boundingBox();
	if (!box) throw new Error('long row missing layout');

	let clip = await boxClip([box], BADGE_MARGIN);
	await shot(
		page,
		outDir,
		`04-words-show-more-long-collapsed-${viewportTag}`,
		clip,
		[{ id: 1, label: LEGEND[key].showMoreLongCollapsed, locator: row }],
		{ label, mock: 'yes', viewport: viewportTag, word: 'contingency' }
	);

	await toggle.click();
	await page.getByText('Show less').waitFor({ state: 'visible', timeout: 5_000 });
	await expectDetailPanelClosed(row);

	box = await row.boundingBox();
	if (!box) throw new Error('long row missing layout after expand');
	clip = await boxClip([box], BADGE_MARGIN);
	await shot(
		page,
		outDir,
		`05-words-show-more-long-expanded-${viewportTag}`,
		clip,
		[{ id: 1, label: LEGEND[key].showMoreLongExpanded, locator: row }],
		{ label, mock: 'yes', viewport: viewportTag, word: 'contingency' }
	);
}

function rowDetailActivator(row: Locator) {
	return row.locator('div[role="button"][aria-pressed]');
}

async function expectDetailPanelClosed(row: Locator) {
	const pressed = await rowDetailActivator(row).getAttribute('aria-pressed');
	if (pressed !== 'false') {
		throw new Error(`Expected word detail to stay closed (aria-pressed=false), got ${pressed}`);
	}
}

async function captureSendA11y(page: Page, outDir: string, viewportTag: string) {
	await page.goto(`${baseUrl}/conversations/${CONVERSATION_ID}`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('conversation-session-page').waitFor({ state: 'visible', timeout: 90_000 });
	const send = page.getByTestId('session-send-button');
	await send.waitFor({ state: 'visible', timeout: 60_000 });

	const a11y = await send.evaluate((el) => {
		const button = el as HTMLButtonElement;
		const labels = button.labels ? Array.from(button.labels) : [];

		return {
			role: el.getAttribute('role') ?? 'button',
			name: el.getAttribute('aria-label'),
			accessibleName: labels.map((label) => label.textContent)
		};
	});

	const key = legendKey();
	await writeFile(
		path.join(outDir, `03-session-send-a11y-${viewportTag}.json`),
		`${JSON.stringify({ label, viewport: viewportTag, mock: 'yes', sendButton: a11y }, null, 2)}\n`
	);

	const composer = page.getByTestId('session-message-composer');
	await composer.waitFor({ state: 'visible', timeout: 60_000 });
	const specs: FrameSpec[] = [{ id: 1, label: LEGEND[key].a11y, locator: send }];
	await shot(page, outDir, `03-session-send-a11y-${viewportTag}`, null, specs, {
		label,
		mock: 'yes',
		viewport: viewportTag,
		ariaLabel: a11y.name ?? '(none)'
	});
}

async function runViewport(outDir: string, width: number, height: number) {
	const viewportTag = `${width}x${height}`;
	await mkdir(outDir, { recursive: true });

	const browser = await chromium.launch();
	const context = await browser.newContext({
		viewport: { width, height },
		deviceScaleFactor: 1
	});
	const page = await context.newPage();
	await installApiMocks(page);

	await captureShowMoreRow(page, outDir, viewportTag);
	await captureShowMoreLong(page, outDir, viewportTag);
	await captureBankDropdown(page, outDir, viewportTag);
	await captureSendA11y(page, outDir, viewportTag);

	await context.close();
	await browser.close();
}

await runViewport(outRoot, 1440, 900);
await runViewport(outRoot, 390, 844);
console.log(`Evidence written to ${outRoot} (${label})`);
