/**
 * UX audit 2027-01-01 evidence (mocked API — not production).
 *
 *   EVIDENCE_LABEL=before-main bun run scripts/evidence/capture-ux-audit-2027.mts
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-ux-audit-2027.mts
 */
import { chromium, type BrowserContext, type Page, type Route } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const label = process.env.EVIDENCE_LABEL ?? 'capture';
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
let languagePutDelayMs = 0;

type Frame = { id: number; label: string; locator: string };

async function writeManifest(file: string, page: Page, frames: Frame[]) {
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
		path.join(outRoot, `${file}.manifest.json`),
		`${JSON.stringify({ file: `${file}.png`, frames: manifestFrames }, null, 2)}\n`
	);
}

async function shot(page: Page, name: string, frames: Frame[] = []) {
	const file = `${name}.png`;
	await page.screenshot({ path: path.join(outRoot, file), fullPage: name.includes('full') });
	if (frames.length > 0) {
		await writeManifest(name, page, frames);
	}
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

		const delay = slowResponses ? 2500 : 0;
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
							sourceWord: 'hello',
							translation: 'cześć',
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

async function seedAuth(context: BrowserContext, englishDraft: boolean) {
	await context.addInitScript(
		({ user, draft }) => {
			localStorage.setItem('ord_app_user', JSON.stringify(user));
			if (draft) {
				localStorage.setItem(
					'capture_words_draft_learner-mock@ord.test_ENGLISH',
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
		{ user: MOCK_USER, draft: englishDraft }
	);
}

async function captureHomeLoading(
	page: Page,
	viewport: { width: number; height: number },
	tag: string
) {
	slowResponses = true;
	await page.setViewportSize(viewport);
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.waitForTimeout(400);
	await shot(page, `home-loading-${tag}`, [
		{
			id: 1,
			label: 'Welcome / quick actions area while data is still loading (mocked API delay)',
			locator: '[data-testid="landing-v2-page"]'
		},
		{
			id: 2,
			label: 'Progress skeleton or placeholder while overview loads',
			locator: '[data-testid="landing-v2-progress-section"]'
		}
	]);
	slowResponses = false;
}

async function captureConversations(page: Page) {
	await page.setViewportSize({ width: 1440, height: 900 });
	slowResponses = true;
	const navigation = page.goto(`${baseUrl}/conversations`, { waitUntil: 'domcontentloaded' });
	await page.waitForTimeout(350);
	await shot(page, 'conversations-loading-1440x900', [
		{
			id: 1,
			label: 'Conversation list skeleton while mocked API is delayed',
			locator: '[data-testid="conversations-page"]'
		}
	]);
	await navigation;
	slowResponses = false;
	await page.getByTestId('conversations-list').waitFor({ state: 'visible', timeout: 60_000 });
	await shot(page, 'conversations-grouped-1440x900', [
		{
			id: 1,
			label: 'Recency section heading (This week on main / Last 7 days on fix branch)',
			locator:
				'#conversations-section-last_7_days, #conversations-section-THIS_WEEK, #conversations-section-this_week'
		},
		{
			id: 2,
			label: 'Conversation row grouped under activity date (mocked)',
			locator: '[data-testid="conversation-row-conv-window"]'
		}
	]);
}

async function captureLanguageSwitch(page: Page) {
	languagePutDelayMs = 2000;
	mockUser = structuredClone(MOCK_USER);
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByRole('button', { name: /open menu/i }).click();
	const trigger = page.getByTestId('sidebar-learning-language-trigger');
	await trigger.click();
	await page.getByRole('menuitem', { name: 'German' }).click();
	await page.waitForTimeout(150);
	await shot(page, 'mobile-language-switch-pending-390x844', [
		{
			id: 1,
			label: 'Learning-language switcher shows pending state while PUT is in flight (mocked delay)',
			locator: '[data-testid="sidebar-learning-language-trigger"]'
		},
		{
			id: 2,
			label: 'Add words badge should follow per-language draft only',
			locator: '[data-testid="sidebar-capture-words"]'
		}
	]);
	languagePutDelayMs = 0;
	await page.waitForTimeout(2200);
	await shot(page, 'mobile-german-no-draft-badge-390x844', [
		{
			id: 1,
			label: 'German selected — no Add words badge when only English draft exists (mocked)',
			locator: '[data-testid="sidebar-capture-words"]'
		}
	]);
}

async function captureResize(page: Page) {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('landing-v2-page').waitFor({ state: 'visible' });
	await page.setViewportSize({ width: 390, height: 844 });
	await page.waitForTimeout(300);
	await shot(page, 'mobile-after-resize-390x844', [
		{
			id: 1,
			label:
				'Main content should align to the viewport after desktop→mobile resize (no horizontal drift)',
			locator: '[data-testid="landing-v2-page"]'
		}
	]);
}

async function captureHomeLayoutDesktop(page: Page) {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('landing-v2-progress-section').waitFor({ state: 'visible' });
	await shot(page, 'home-desktop-layout-1440x900-full', [
		{
			id: 1,
			label: 'Shortcut quick actions within welcome header',
			locator: '[data-testid="landing-v2-quick-actions"]'
		},
		{
			id: 2,
			label: 'Progress section sits closer below welcome (reduced vertical gap)',
			locator: '[data-testid="landing-v2-progress-section"]'
		}
	]);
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

	await captureHomeLoading(page, { width: 390, height: 844 }, '390x844');
	await captureHomeLoading(page, { width: 1440, height: 900 }, '1440x900');
	await captureConversations(page);
	await captureLanguageSwitch(page);
	await captureResize(page);
	await captureHomeLayoutDesktop(page);

	await browser.close();
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
