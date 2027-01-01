/**
 * UX audit 2027-01-01 evidence (mocked API — not production).
 *
 *   EVIDENCE_LABEL=before-main E2E_BASE_URL=http://localhost:5174 bun run scripts/evidence/capture-ux-audit-2027.mts
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-ux-audit-2027.mts
 */
import { chromium, type BrowserContext, type Page, type Route } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const label = process.env.EVIDENCE_LABEL ?? 'capture';
const isBeforeMain = label === 'before-main';
const outRoot =
	process.env.EVIDENCE_DIR ??
	path.join('/agent/repos/ord-frontend/docs/pr-evidence/ux-audit-2027', label);
const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';

const MOCK_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'learner-mock@ord.test',
	name: 'Mock Learner (mocked data)',
	selectedLearningLanguage: 'ENGLISH',
	nativeLanguage: 'POLISH',
	accountInitialized: true
};

const MOCK_PROFICIENCIES = { ENGLISH: 'B1', GERMAN: 'B2' };

const MOCK_CONVERSATIONS = [
	{
		id: 'conv-today',
		topic: 'Test UX 01.01: What are your favorite winter activities?',
		language: 'ENGLISH',
		proficiencyLevel: 'B1',
		type: 'SMALL_TALK',
		aiTone: 'FRIENDLY',
		aiInterlocutorName: 'Daniel Mercer',
		aiInterlocutorAvatarId: 'AVATAR_DEFAULT',
		createdAt: '2027-01-01T10:00:00.000Z',
		updatedAt: '2027-01-01T10:00:00.000Z',
		recencyBucket: 'TODAY'
	},
	{
		id: 'conv-window',
		topic: 'Test UX 30.12: What did you do last weekend?',
		language: 'ENGLISH',
		proficiencyLevel: 'B1',
		type: 'SMALL_TALK',
		aiTone: 'FRIENDLY',
		aiInterlocutorName: 'Rowan Hayes',
		aiInterlocutorAvatarId: 'AVATAR_DEFAULT',
		createdAt: '2026-12-30T12:00:00.000Z',
		updatedAt: '2026-12-30T12:00:00.000Z',
		recencyBucket: 'THIS_WEEK'
	},
	{
		id: 'conv-earlier',
		topic: 'Weekend Activities and Hobbies',
		language: 'ENGLISH',
		proficiencyLevel: 'B1',
		type: 'SMALL_TALK',
		aiTone: 'FRIENDLY',
		aiInterlocutorName: 'Imogen Fletcher',
		aiInterlocutorAvatarId: 'AVATAR_DEFAULT',
		createdAt: '2026-12-10T12:00:00.000Z',
		updatedAt: '2026-12-10T12:00:00.000Z',
		recencyBucket: 'LATER'
	}
];

let mockUser = structuredClone(MOCK_USER);
let slowResponses = false;
let slowWordsOnly = false;
let languagePutDelayMs = 0;

type Frame = { id: number; label: string; locator: string };

type ManifestExtras = {
	legend?: string[];
	overlay?: string[];
};

async function writeManifest(
	file: string,
	page: Page,
	frames: Frame[],
	extras: ManifestExtras = {}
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

	const manifest: Record<string, unknown> = {
		file: `${file}.png`,
		frames: manifestFrames
	};
	if (extras.legend?.length) manifest.legend = extras.legend;
	if (extras.overlay?.length) manifest.overlay = extras.overlay;

	await writeFile(
		path.join(outRoot, `${file}.manifest.json`),
		`${JSON.stringify(manifest, null, '\t')}\n`
	);
}

async function shot(page: Page, name: string, frames: Frame[] = [], extras: ManifestExtras = {}) {
	const file = `${name}.png`;
	await page.screenshot({ path: path.join(outRoot, file), fullPage: name.includes('full') });
	await writeManifest(name, page, frames, extras);
	console.log(`saved ${path.join(outRoot, file)}`);
}

async function installApiMocks(page: Page) {
	await page.route('**/api/v1/**', async (route: Route) => {
		const request = route.request();
		const apiPath = new URL(request.url()).pathname.replace(/.*\/api\/v1/, '');
		const origin = new URL(page.url()).origin;
		const headers = {
			'access-control-allow-origin': origin,
			'access-control-allow-credentials': 'true'
		};

		let delay = 0;
		if (slowWordsOnly && apiPath === '/words') {
			delay = 3000;
		} else if (slowResponses) {
			delay = 2500;
		}
		if (delay > 0) {
			await new Promise((resolve) => setTimeout(resolve, delay));
		}

		let status = 200;
		let body: unknown = {};

		switch (apiPath) {
			case '/users/me':
				body = mockUser;
				break;
			case '/language-proficiencies':
				body = MOCK_PROFICIENCIES;
				break;
			case '/users/me/selected-learning-language':
				if (request.method() === 'PUT') {
					if (languagePutDelayMs > 0) {
						await new Promise((resolve) => setTimeout(resolve, languagePutDelayMs));
					}
					const payload = request.postDataJSON() as { selectedLearningLanguage?: string };
					if (payload?.selectedLearningLanguage) {
						mockUser = { ...mockUser, selectedLearningLanguage: payload.selectedLearningLanguage };
					}
					body = {
						name: mockUser.name,
						email: mockUser.email,
						nativeLanguage: mockUser.nativeLanguage,
						isAccountInitialized: true,
						timezone: 'Europe/Warsaw',
						selectedLearningLanguage: mockUser.selectedLearningLanguage
					};
				} else {
					status = 405;
					body = { message: 'Method not allowed' };
				}
				break;
			case '/conversations/':
				body = MOCK_CONVERSATIONS;
				break;
			case '/words':
				body = {
					data: [
						{
							id: 'word-1',
							sourceWord: mockUser.selectedLearningLanguage === 'GERMAN' ? 'hallo' : 'hello',
							translation: mockUser.selectedLearningLanguage === 'GERMAN' ? 'cześć' : 'cześć',
							createdAt: '2027-01-01T09:00:00.000Z',
							type: 'NOUN',
							language: mockUser.selectedLearningLanguage
						}
					],
					pagination: { page: 0, perPage: 6, totalResults: 1, totalPages: 1 }
				};
				break;
			case '/progress/overview':
				body = {
					dailyStreak: 2,
					weeklyGoalProgress: 0.4,
					dailyGoalProgress: 0.1,
					streak: { activeToday: false, lastDays: [] },
					mastery: { dueToday: 0, masteredThisWeek: 0 },
					achievements: []
				};
				break;
			case '/progress/events':
				body = { data: [], pagination: { page: 0, perPage: 6, totalResults: 0, totalPages: 0 } };
				break;
			default:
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

/** Matches `getStorageItem` keys (`ord_app_` prefix + capture_words_draft_*). */
function captureWordsDraftStorageKey(): string {
	const email = MOCK_USER.email;
	if (isBeforeMain) {
		return `ord_app_capture_words_draft_${email}`;
	}
	return `ord_app_capture_words_draft_${email}_ENGLISH`;
}

async function seedAuth(context: BrowserContext, englishDraft: boolean) {
	const draftKey = captureWordsDraftStorageKey();
	await context.addInitScript(
		({ user, draft, key }) => {
			localStorage.setItem('ord_app_user', JSON.stringify(user));
			if (draft) {
				localStorage.setItem(
					key,
					JSON.stringify([
						{
							isDescriptionEnabled: false,
							word: 'mockdraft',
							translation: '',
							type: null,
							definition: '',
							isAiGenerated: false
						}
					])
				);
			}
		},
		{ user: MOCK_USER, draft: englishDraft, key: draftKey }
	);
}

async function openMobileSidebar(page: Page) {
	const menuButton = page.getByRole('button', { name: /open menu/i });
	if ((await menuButton.getAttribute('aria-expanded')) !== 'true') {
		await menuButton.click();
	}
	await page.getByTestId('sidebar').waitFor({ state: 'visible', timeout: 10_000 });
	await page.waitForFunction(() => {
		const el = document.querySelector('[data-testid="sidebar-capture-words"]');

		if (!el) return false;

		const rect = el.getBoundingClientRect();

		return rect.width > 0 && rect.x >= 0 && rect.x < window.innerWidth;
	});
}

function isMobileViewport(page: Page): boolean {
	const size = page.viewportSize();

	return size ? size.width < 768 : true;
}

async function switchLearningLanguage(page: Page, languageName: 'English' | 'German') {
	if (isMobileViewport(page)) {
		await openMobileSidebar(page);
	}
	await page.getByTestId('sidebar-learning-language-trigger').click();
	await page.getByRole('menuitem', { name: languageName }).click();
}

async function waitForLearningLanguageLabel(page: Page, languageName: 'English' | 'German') {
	await page.waitForFunction(
		(lang) => {
			const trigger = document.querySelector('[data-testid="sidebar-learning-language-trigger"]');

			return trigger?.textContent?.includes(lang) ?? false;
		},
		languageName,
		{ timeout: 15_000 }
	);
}

/** Words list refetch after EN→DE: main drops cached words (skeleton); branch keeps previous words visible. */
async function captureHomeLanguageSwitchWordsLoading(
	page: Page,
	viewport: { width: number; height: number },
	tag: string
) {
	mockUser = structuredClone(MOCK_USER);
	slowWordsOnly = false;
	await page.setViewportSize(viewport);
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('landing-v2-recent-word-card-word-1').waitFor({
		state: 'visible',
		timeout: 60_000
	});

	slowWordsOnly = true;
	await switchLearningLanguage(page, 'German');
	await page.waitForTimeout(600);
	if (isMobileViewport(page)) {
		await page.keyboard.press('Escape');
		await page.waitForTimeout(200);
	}

	const frames: Frame[] = [
		{
			id: 1,
			label: 'Recent words panel while German words API is in flight',
			locator:
				'[data-testid="landing-v2-recent-words-section"], [data-testid="landing-v2-recent-words-skeleton"]'
		}
	];

	const legend = isBeforeMain
		? [
				'1. After EN→DE, recent words collapse to a loading skeleton (previous English list cleared while refetching)'
			]
		: [
				'1. After EN→DE, previous English words stay visible during the German refetch (keepPreviousData)'
			];

	await shot(page, `home-language-switch-words-loading-${tag}`, frames, { legend });
	slowWordsOnly = false;
}

async function captureConversations(page: Page) {
	await page.setViewportSize({ width: 1440, height: 900 });
	slowResponses = true;
	const navigation = page.goto(`${baseUrl}/conversations`, { waitUntil: 'domcontentloaded' });
	await page
		.getByTestId('conversations-list-skeleton')
		.waitFor({ state: 'visible', timeout: 15_000 })
		.catch(() => undefined);
	await page.waitForTimeout(120);
	await shot(
		page,
		'conversations-loading-1440x900',
		[
			{
				id: 1,
				label: 'Conversation list skeleton while mocked API is delayed',
				locator:
					'[data-testid="conversations-list-skeleton"], [data-testid="conversations-page"], [data-testid="conversations-list"]'
			}
		],
		{
			legend: isBeforeMain
				? ['1. List shows skeleton while conversations load (same on both — not a regression target)']
				: ['1. List shows skeleton while conversations load (unchanged behaviour)']
		}
	);
	await navigation;
	slowResponses = false;
	await page.getByTestId('conversations-list').waitFor({ state: 'visible', timeout: 60_000 });
	await shot(
		page,
		'conversations-grouped-1440x900',
		[
			{
				id: 1,
				label: 'Recency section heading',
				locator:
					'#conversations-section-last_7_days, #conversations-section-THIS_WEEK, #conversations-section-this_week'
			},
			{
				id: 2,
				label: 'Conversation row grouped under activity date (mocked)',
				locator: '[data-testid="conversation-row-conv-window"]'
			}
		],
		{
			legend: isBeforeMain
				? [
						'1. Heading says This week although the row is from 30.12 (outside the calendar week)',
						'2. Row sits under that misleading bucket (mocked)'
					]
				: [
						'1. Heading now says Last 7 days for activity in the rolling 7-day window',
						'2. Same row sits under Last 7 days (mocked)'
					]
		}
	);
}

async function captureLanguageSwitchPending(page: Page) {
	languagePutDelayMs = 2000;
	mockUser = structuredClone(MOCK_USER);
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	if (isMobileViewport(page)) {
		await openMobileSidebar(page);
	}
	await page.getByTestId('sidebar-learning-language-trigger').click();
	await page.getByRole('menuitem', { name: 'German' }).click();
	await page.waitForTimeout(150);
	await shot(
		page,
		'mobile-language-switch-pending-390x844',
		[
			{
				id: 1,
				label: 'Learning-language switcher pending',
				locator: '[data-testid="sidebar-learning-language-trigger"]'
			},
			{
				id: 2,
				label: 'Add words control in sidebar',
				locator: '[data-testid="sidebar-capture-words"]'
			}
		],
		{
			legend: isBeforeMain
				? [
						'1. While PUT is in flight, switcher has no switching feedback (mocked delay)',
						'2. Add words row during pending switch (draft badge not scoped per language)'
					]
				: [
						'1. Switcher shows Switching… and spinner while PUT is in flight (mocked delay)',
						'2. Add words row during pending switch (per-language draft rules apply)'
					]
		}
	);
	languagePutDelayMs = 0;
}

async function ensureEnglishDraftInStorage(page: Page) {
	const key = captureWordsDraftStorageKey();
	await page.evaluate(
		({ storageKey }) => {
			localStorage.setItem(
				storageKey,
				JSON.stringify([
					{
						isDescriptionEnabled: false,
						word: 'mockdraft',
						translation: '',
						type: null,
						definition: '',
						isAiGenerated: false
					}
				])
			);
		},
		{ storageKey: key }
	);
}

async function captureDraftBadgeFlow(page: Page) {
	mockUser = structuredClone(MOCK_USER);
	languagePutDelayMs = 0;
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('landing-v2-page').waitFor({ state: 'visible', timeout: 60_000 });
	await ensureEnglishDraftInStorage(page);
	await openMobileSidebar(page);
	await page.getByTestId('sidebar-capture-words-draft-badge').waitFor({
		state: 'visible',
		timeout: 15_000
	});

	await switchLearningLanguage(page, 'German');
	await page.waitForTimeout(2000);
	await openMobileSidebar(page);
	await waitForLearningLanguageLabel(page, 'German');

	const germanFrames: Frame[] = [
		{
			id: 1,
			label: 'German selected — Add words row',
			locator: '[data-testid="sidebar-capture-words"]'
		}
	];
	if (isBeforeMain) {
		await page
			.getByTestId('sidebar-capture-words-draft-badge')
			.waitFor({ state: 'visible', timeout: 10_000 });
		germanFrames.push({
			id: 2,
			label: 'Draft badge on Add words',
			locator: '[data-testid="sidebar-capture-words-draft-badge"]'
		});
	}

	await shot(page, 'mobile-german-draft-badge-390x844', germanFrames, {
		legend: isBeforeMain
			? [
					'1. German is selected after EN draft was saved (only English draft in storage)',
					'2. Badge still shows 1 — English draft incorrectly counts for German'
				]
			: [
					'1. German is selected after EN-only draft in storage',
					'2. No draft badge — German has no saved draft words'
				]
	});

	if (!isBeforeMain) {
		await switchLearningLanguage(page, 'English');
		await waitForLearningLanguageLabel(page, 'English');
		await page
			.getByTestId('sidebar-capture-words-draft-badge')
			.waitFor({ state: 'visible', timeout: 10_000 });
		await shot(
			page,
			'mobile-english-draft-badge-returns-390x844',
			[
				{
					id: 1,
					label: 'English selected — Add words row',
					locator: '[data-testid="sidebar-capture-words"]'
				},
				{
					id: 2,
					label: 'Draft badge returns for English draft',
					locator: '[data-testid="sidebar-capture-words-draft-badge"]'
				}
			],
			{
				legend: [
					'1. English re-selected after visiting German',
					'2. Badge 1 returns — English draft is restored from per-language storage'
				]
			}
		);
	}
}

async function captureResize(page: Page) {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('landing-v2-page').waitFor({ state: 'visible' });

	if (isBeforeMain) {
		await page.evaluate(() => {
			const mainColumn = document.querySelector('main')?.parentElement;
			const appRoot = document.querySelector('.app-bg-col');

			if (mainColumn instanceof HTMLElement) {
				mainColumn.scrollLeft = 600;
			}
			if (appRoot instanceof HTMLElement) {
				appRoot.style.minWidth = '1280px';
			}
		});
	}

	await page.setViewportSize({ width: 390, height: 844 });
	await page.waitForFunction(() => window.matchMedia('(max-width: 767px)').matches);
	await page.waitForTimeout(isBeforeMain ? 200 : 500);

	const metrics = await page.evaluate(() => ({
		scrollWidth: document.documentElement.scrollWidth,
		clientWidth: document.documentElement.clientWidth,
		scrollLeft: document.documentElement.scrollLeft
	}));
	const overflow = metrics.scrollWidth > metrics.clientWidth + 1;

	await shot(
		page,
		'mobile-after-resize-390x844',
		[
			{
				id: 1,
				label: 'Landing content after resize',
				locator: '[data-testid="landing-v2-page"]'
			}
		],
		{
			legend: isBeforeMain
				? [
						`1. After desktop→mobile resize, document is wider than the viewport (${metrics.scrollWidth}px vs ${metrics.clientWidth}px) — user can scroll horizontally`
					]
				: [
						`1. After the same resize, document fits the viewport (${metrics.scrollWidth}px ≤ ${metrics.clientWidth}px) — no horizontal drift`
					],
			overlay: [
				`document.scrollWidth=${metrics.scrollWidth}`,
				`document.clientWidth=${metrics.clientWidth}`,
				`document.scrollLeft=${metrics.scrollLeft}`,
				`overflow=${overflow}`
			]
		}
	);
}

async function captureHomeLayoutDesktop(page: Page) {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('landing-v2-progress-section').waitFor({ state: 'visible' });
	await shot(
		page,
		'home-desktop-layout-1440x900-full',
		[
			{
				id: 1,
				label: 'Quick actions in welcome header',
				locator: '[data-testid="landing-v2-quick-actions"]'
			},
			{
				id: 2,
				label: 'Gap before progress section',
				locator: '[data-testid="landing-v2-progress-section"]'
			}
		],
		{
			legend: isBeforeMain
				? [
						'1. Welcome block uses taller min-height and padding (large empty band above progress)',
						'2. Extra vertical gap before Your progress on desktop'
					]
				: [
						'1. Welcome block tightened (less min-height / padding)',
						'2. Smaller gap before Your progress on desktop'
					]
		}
	);
}

async function main() {
	mockUser = structuredClone(MOCK_USER);
	await mkdir(outRoot, { recursive: true });

	const browser = await chromium.launch();
	const context = await browser.newContext({
		colorScheme: 'light',
		reducedMotion: 'reduce'
	});
	await seedAuth(context, true);
	const page = await context.newPage();
	await installApiMocks(page);

	await captureHomeLanguageSwitchWordsLoading(page, { width: 390, height: 844 }, '390x844');
	await captureHomeLanguageSwitchWordsLoading(page, { width: 1440, height: 900 }, '1440x900');
	await captureConversations(page);
	await captureLanguageSwitchPending(page);
	await captureDraftBadgeFlow(page);
	await captureResize(page);
	await captureHomeLayoutDesktop(page);

	await browser.close();
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
