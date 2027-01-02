/**
 * Language switch guard evidence (mocked API).
 *
 *   EVIDENCE_LABEL=before-main E2E_BASE_URL=http://localhost:5174 bun run scripts/evidence/capture-language-switch-guard.mts
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-language-switch-guard.mts
 */
import { chromium, type BrowserContext, type Page, type Route } from 'playwright';
import { expect } from '@playwright/test';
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
const MOCK_OVERLAY = ['mocked local API data — not production'];

let mockUser = structuredClone(MOCK_USER);
let languagePutDelayMs = 0;
let languagePutFail = false;
let languagePutHang = false;

type Frame = { id: number; label: string; locator: string };

function wordsLanguageFromRequest(request: { url: () => string }): string {
	const url = new URL(request.url());

	return url.searchParams.get('language') ?? mockUser.selectedLearningLanguage ?? 'ENGLISH';
}

async function writeManifest(
	file: string,
	page: Page,
	frames: Frame[],
	legend: string[] = [],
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
		path.join(outRoot, `${file}.manifest.json`),
		`${JSON.stringify({ file: `${file}.png`, frames: manifestFrames, legend, overlay }, null, '\t')}\n`
	);
}

async function shot(
	page: Page,
	name: string,
	frames: Frame[],
	legend: string[],
	overlay: string[] = MOCK_OVERLAY
) {
	const file = `${name}.png`;
	await page.screenshot({ path: path.join(outRoot, file) });
	await writeManifest(name, page, frames, legend, overlay);
	console.log(`saved ${path.join(outRoot, file)}`);
}

async function installApiMocks(page: Page) {
	await page.route('**/api/v1/**', async (route: Route) => {
		const request = route.request();
		const pathname = new URL(request.url()).pathname;
		const v1Marker = '/api/v1';
		const markerIndex = pathname.indexOf(v1Marker);
		const apiPath = markerIndex >= 0 ? pathname.slice(markerIndex + v1Marker.length) : pathname;
		const origin = new URL(page.url()).origin;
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
				{
					const language = wordsLanguageFromRequest(request);
					body = {
						data: [
							{
								id: 'word-en-1',
								sourceWord: language === 'GERMAN' ? 'hallo' : 'hello',
								translation: 'cześć',
								createdAt: '2027-01-01T09:00:00.000Z',
								type: 'NOUN',
								language
							}
						],
						pagination: { page: 0, perPage: 6, totalResults: 1, totalPages: 1 }
					};
				}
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

async function waitForHomeSettled(page: Page) {
	const wordsLoaded = page.waitForResponse(
		(response) => response.url().includes('/api/v1/words') && response.ok(),
		{ timeout: 60_000 }
	);
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await wordsLoaded;
	await page.getByTestId('landing-v2-page').waitFor({ state: 'visible', timeout: 60_000 });
	await page.getByTestId('landing-v2-quick-actions').waitFor({ state: 'visible', timeout: 60_000 });
	await page
		.getByTestId('landing-v2-action-add-words')
		.waitFor({ state: 'visible', timeout: 60_000 });
	await page
		.getByTestId('landing-v2-recent-word-card-word-en-1')
		.waitFor({ state: 'visible', timeout: 60_000 });
}

async function switchToGerman(page: Page) {
	if (isMobileViewport(page)) {
		await openMobileSidebar(page);
	}

	await page.getByTestId('sidebar-learning-language-trigger').click();
	await page.getByRole('menuitem', { name: 'German' }).click();
}

async function capturePendingSwitch(page: Page, tag: string) {
	mockUser = structuredClone(MOCK_USER);
	languagePutDelayMs = 2500;
	languagePutFail = false;
	languagePutHang = false;

	const [width, height] = tag.includes('390x844') ? [390, 844] : [1440, 900];
	await page.setViewportSize({ width, height });
	await waitForHomeSettled(page);

	await switchToGerman(page);
	await page.waitForTimeout(300);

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
				label: 'Home dashboard card (progress + recent words)',
				locator: '[data-testid="landing-v2-page"]'
			},
			{
				id: 3,
				label: 'Quick actions row including Add words',
				locator: '[data-testid="landing-v2-quick-actions"]'
			}
		],
		isBeforeMain
			? [
					'1. Switcher shows Switching… while mocked PUT is delayed (2.5s)',
					'2. Dashboard stays at full opacity — stale English “hello” still shown under German label',
					'3. Quick actions stay clickable (no main-content guard on main)'
				]
			: [
					'1. Switcher shows Switching… while mocked PUT is delayed (2.5s)',
					'2. Dashboard is dimmed with aria-busy on private-layout main during the guard',
					'3. Quick actions are inside the guarded main column and cannot be used'
				]
	);

	languagePutDelayMs = 0;
}

async function waitForRollbackToEnglish(page: Page) {
	const trigger = page.getByTestId('sidebar-learning-language-trigger');
	const rollbackTimeoutMs = 25_000;

	await page.getByRole('alert').first().waitFor({ state: 'visible', timeout: rollbackTimeoutMs });

	if (isMobileViewport(page)) {
		await openMobileSidebar(page);
	}

	await expect
		.poll(
			async () => {
				const isSwitching = (await trigger.getAttribute('aria-busy')) === 'true';
				if (isSwitching) {
					return false;
				}

				const storedLanguage = await page.evaluate(() => {
					const raw = localStorage.getItem('ord_app_user');
					if (!raw) return null;

					return (JSON.parse(raw) as { selectedLearningLanguage?: string }).selectedLearningLanguage;
				});

				if (storedLanguage === 'ENGLISH') {
					return true;
				}

				const text = await trigger.innerText();
				const ariaLabel = (await trigger.getAttribute('aria-label')) ?? '';

				return (
					(text.includes('English') && !text.includes('Switching')) ||
					/currently English/i.test(ariaLabel)
				);
			},
			{ timeout: rollbackTimeoutMs }
		)
		.toBe(true);
	await page
		.getByTestId('landing-v2-recent-word-card-word-en-1')
		.waitFor({ state: 'visible', timeout: rollbackTimeoutMs });
}

async function capturePutFailure(page: Page, tag: string) {
	mockUser = structuredClone(MOCK_USER);
	languagePutFail = true;
	languagePutDelayMs = 0;
	languagePutHang = false;

	const [width, height] = tag.includes('390x844') ? [390, 844] : [1440, 900];
	await page.setViewportSize({ width, height });
	await waitForHomeSettled(page);

	await switchToGerman(page);
	await waitForRollbackToEnglish(page);

	await shot(
		page,
		`language-switch-put-failure-${tag}`,
		[
			{
				id: 1,
				label: 'Switcher after mocked PUT 500 — English restored',
				locator: '[data-testid="sidebar-learning-language-trigger"]'
			},
			{
				id: 2,
				label: 'Error toast after failed language save',
				locator: '[role="alert"]'
			},
			{
				id: 3,
				label: 'Recent word card shows English “hello” (mocked)',
				locator: '[data-testid="landing-v2-recent-words-section"]'
			}
		],
		isBeforeMain
			? [
					'1. After mocked PUT 500, switcher should revert to English when rollback works',
					'2. One error alert toast should appear after failure',
					'3. English vocabulary “hello” should return after rollback (mocked API)'
				]
			: [
					'1. Switcher shows English again and is enabled after mocked PUT 500 rollback',
					'2. One error alert toast is visible',
					'3. Recent words show English “hello”, not German “hallo”'
				]
	);

	languagePutFail = false;
}

async function capturePutTimeout(page: Page, tag: string) {
	mockUser = structuredClone(MOCK_USER);
	languagePutFail = false;
	languagePutDelayMs = 0;
	languagePutHang = true;

	const [width, height] = tag.includes('390x844') ? [390, 844] : [1440, 900];
	await page.setViewportSize({ width, height });
	await waitForHomeSettled(page);

	await switchToGerman(page);
	await waitForRollbackToEnglish(page);

	await shot(
		page,
		`language-switch-put-timeout-${tag}`,
		[
			{
				id: 1,
				label: 'Switcher after 10s PUT timeout — English restored',
				locator: '[data-testid="sidebar-learning-language-trigger"]'
			},
			{
				id: 2,
				label: 'Timeout error toast',
				locator: '[role="alert"]'
			},
			{
				id: 3,
				label: 'English recent word after timeout rollback',
				locator: '[data-testid="landing-v2-recent-words-section"]'
			}
		],
		[
			'1. Hung mocked PUT aborts at 10s; switcher returns to English',
			'2. Timeout error toast is shown (rollback)',
			'3. English “hello” visible again — mocked words by language query param'
		]
	);

	languagePutHang = false;
}

async function main() {
	await mkdir(outRoot, { recursive: true });

	const browser = await chromium.launch();
	const context = await browser.newContext({
		colorScheme: 'light',
		viewport: { width: 1440, height: 900 },
		reducedMotion: 'reduce'
	});
	await seedAuth(context);

	async function newScenarioPage() {
		const page = await context.newPage();
		await installApiMocks(page);

		return page;
	}

	async function withScenario(run: (page: Page) => Promise<void>) {
		const page = await newScenarioPage();

		try {
			await run(page);
		} finally {
			await page.close();
		}
	}

	await withScenario((page) => capturePendingSwitch(page, 'desktop-1440x900'));
	await withScenario((page) => capturePendingSwitch(page, 'mobile-390x844'));
	if (!isBeforeMain) {
		await withScenario((page) => capturePutFailure(page, 'desktop-1440x900'));
		await withScenario((page) => capturePutFailure(page, 'mobile-390x844'));
		await withScenario((page) => capturePutTimeout(page, 'desktop-1440x900'));
		await withScenario((page) => capturePutTimeout(page, 'mobile-390x844'));
	}

	await browser.close();
	console.log(`Evidence written to ${outRoot}`);
}

void main();
