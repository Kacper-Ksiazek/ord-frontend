/**
 * Language switch guard evidence (mocked API).
 *
 *   EVIDENCE_LABEL=before-main E2E_BASE_URL=http://localhost:5174 bun run scripts/evidence/capture-language-switch-guard.mts
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-language-switch-guard.mts
 */
import { chromium, type BrowserContext, type Page, type Route } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const label = process.env.EVIDENCE_LABEL ?? 'capture';
const isBeforeMain = label === 'before-main';
const outRoot =
	process.env.EVIDENCE_DIR ??
	path.join('/agent/repos/ord-frontend/docs/pr-evidence/language-switch-guard', label);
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

let mockUser = structuredClone(MOCK_USER);
let languagePutDelayMs = 0;
let languagePutFail = false;
let languagePutHang = false;

type Frame = { id: number; label: string; locator: string };

async function writeManifest(file: string, page: Page, frames: Frame[], legend: string[] = []) {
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
		`${JSON.stringify({ file: `${file}.png`, frames: manifestFrames, legend }, null, '\t')}\n`
	);
}

async function shot(page: Page, name: string, frames: Frame[], legend: string[]) {
	const file = `${name}.png`;
	await page.screenshot({ path: path.join(outRoot, file) });
	await writeManifest(name, page, frames, legend);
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
					if (languagePutHang) {
						await new Promise(() => undefined);

						return;
					}
					if (languagePutFail) {
						await route.fulfill({
							status: 500,
							headers,
							contentType: 'application/json',
							body: JSON.stringify({ message: 'Mock PUT failure' })
						});

						return;
					}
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
			case '/words':
				body = {
					data: [
						{
							id: 'word-en-1',
							sourceWord: mockUser.selectedLearningLanguage === 'GERMAN' ? 'hallo' : 'hello',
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
					level: mockUser.selectedLearningLanguage === 'GERMAN' ? 5 : 3,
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

async function seedAuth(context: BrowserContext) {
	await context.addInitScript(
		({ user }) => {
			localStorage.setItem('ord_app_user', JSON.stringify(user));
		},
		{ user: MOCK_USER }
	);
}

function isMobileViewport(page: Page): boolean {
	const size = page.viewportSize();

	return size ? size.width < 768 : true;
}

async function openMobileSidebar(page: Page) {
	const menuButton = page.getByRole('button', { name: /open menu/i });
	if ((await menuButton.getAttribute('aria-expanded')) !== 'true') {
		await menuButton.click();
	}
	await page.getByTestId('sidebar').waitFor({ state: 'visible', timeout: 10_000 });
}

async function switchToGerman(page: Page) {
	if (isMobileViewport(page)) {
		await openMobileSidebar(page);
		await page.evaluate(() => {
			document
				.querySelector<HTMLElement>('[data-testid="sidebar-learning-language-trigger"]')
				?.click();
		});
	} else {
		await page.getByTestId('sidebar-learning-language-trigger').click();
	}
	await page.getByRole('menuitem', { name: 'German' }).click();
}

async function capturePendingSwitch(page: Page, tag: string) {
	mockUser = structuredClone(MOCK_USER);
	languagePutDelayMs = 2500;
	languagePutFail = false;
	languagePutHang = false;

	const [width, height] = tag.includes('390x844') ? [390, 844] : [1440, 900];
	await page.setViewportSize({ width, height });
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('landing-v2-page').waitFor({ state: 'visible', timeout: 60_000 });

	await switchToGerman(page);
	await page.waitForTimeout(200);

	const mainLocator =
		'[data-testid="private-layout-main-content"], [data-testid="landing-v2-page"], main';

	await shot(
		page,
		`language-switch-pending-${tag}`,
		[
			{
				id: 1,
				label: 'Learning-language switcher during slow PUT (mocked)',
				locator: '[data-testid="sidebar-learning-language-trigger"]'
			},
			{
				id: 2,
				label: 'Home main content while label shows German but data may be stale',
				locator: mainLocator
			},
			{
				id: 3,
				label: 'Quick actions (Add words) on home',
				locator: '[data-testid="landing-v2-quick-actions"]'
			}
		],
		isBeforeMain
			? [
					'1. Switcher may show German while PUT is still in flight (mocked 2.5s delay)',
					'2. Main content stays fully bright and interactive — stale English data remains actionable',
					'3. Add words and other actions stay clickable during the switch'
				]
			: [
					'1. Switcher shows Switching… with spinner while PUT is in flight (mocked delay)',
					'2. Main content is dimmed, inert, and aria-busy until the new language data is ready',
					'3. Home quick actions cannot be used while the guard is active'
				]
	);

	languagePutDelayMs = 0;
}

async function capturePutFailure(page: Page, tag: string) {
	mockUser = structuredClone(MOCK_USER);
	languagePutFail = true;
	languagePutDelayMs = 0;
	languagePutHang = false;

	const [width, height] = tag.includes('390x844') ? [390, 844] : [1440, 900];
	await page.setViewportSize({ width, height });
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('landing-v2-page').waitFor({ state: 'visible', timeout: 60_000 });

	await switchToGerman(page);
	await page.waitForTimeout(800);

	await shot(
		page,
		`language-switch-put-failure-${tag}`,
		[
			{
				id: 1,
				label: 'Switcher after failed PUT (mocked 500)',
				locator: '[data-testid="sidebar-learning-language-trigger"]'
			},
			{
				id: 2,
				label: 'Error toast',
				locator: '[data-sonner-toast], [role="status"]'
			}
		],
		isBeforeMain
			? [
					'1. After mocked PUT 500, switcher can stay on German while server still has English',
					'2. Error feedback may be easy to miss; switcher can remain disabled if pending'
				]
			: [
					'1. After mocked PUT 500, switcher reverts to English and is enabled again',
					'2. One clear error toast; main content guard is cleared'
				]
	);

	languagePutFail = false;
}

async function main() {
	await mkdir(outRoot, { recursive: true });

	const browser = await chromium.launch();
	const context = await browser.newContext({
		colorScheme: 'light',
		viewport: { width: 1440, height: 900 }
	});
	await seedAuth(context);
	const page = await context.newPage();
	await installApiMocks(page);

	await capturePendingSwitch(page, 'desktop-1440x900');
	await capturePendingSwitch(page, 'mobile-390x844');
	if (!isBeforeMain) {
		await capturePutFailure(page, 'desktop-1440x900');
		await capturePutFailure(page, 'mobile-390x844');
	}

	await browser.close();
	console.log(`Evidence written to ${outRoot}`);
}

void main();
