/**
 * Evidence capture for sidebar learning-language switcher (mocked API — not production).
 * Usage:
 *   EVIDENCE_LABEL=before-main bun run scripts/evidence/capture-sidebar-learning-language.mts
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-sidebar-learning-language.mts
 */
import { chromium, type BrowserContext, type Page } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const artifactsDir =
	process.env.EVIDENCE_DIR ?? path.join('/opt/cursor/artifacts', 'sidebar-learning-language');
const label = process.env.EVIDENCE_LABEL ?? 'capture';
const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';

const MOCK_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'learner-mock@ord.test',
	name: 'Mock Learner (mocked data)',
	selectedLearningLanguage: 'ENGLISH',
	nativeLanguage: 'POLISH',
	accountInitialized: true
};

/** User only learns English and German; other platform languages have no proficiency. */
const MOCK_PROFICIENCIES: Record<string, string> = {
	ENGLISH: 'B1',
	GERMAN: 'B2'
};

let mockUser = structuredClone(MOCK_USER);

async function installApiMocks(page: Page) {
	await page.route('**/api/v1/**', async (route) => {
		const request = route.request();
		const apiPath = new URL(request.url()).pathname.replace(/.*\/api\/v1/, '');
		const origin = new URL(page.url()).origin;
		const headers = {
			'access-control-allow-origin': origin,
			'access-control-allow-credentials': 'true'
		};

		let status = 200;
		let body: unknown;

		switch (apiPath) {
			case '/users/me':
				body = mockUser;
				break;
			case '/language-proficiencies':
				if (request.method() === 'GET') {
					body = MOCK_PROFICIENCIES;
				} else {
					status = 405;
					body = { message: 'Method not allowed' };
				}
				break;
			case '/users/me/selected-learning-language':
				if (request.method() === 'PUT') {
					const payload = request.postDataJSON() as { selectedLearningLanguage?: string };
					if (payload?.selectedLearningLanguage) {
						mockUser = {
							...mockUser,
							selectedLearningLanguage: payload.selectedLearningLanguage
						};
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
			case '/progress/overview':
				body = { dailyStreak: 0, weeklyGoalProgress: 0, dailyGoalProgress: 0 };
				break;
			case '/progress/events':
				body = { events: [] };
				break;
			case '/words':
				body = { data: [], pagination: { page: 0, perPage: 6, totalResults: 0, totalPages: 0 } };
				break;
			default:
				status = 200;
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

async function seedMockAuth(context: BrowserContext) {
	await context.addInitScript((user) => {
		localStorage.setItem('ord_app_user', JSON.stringify(user));
	}, MOCK_USER);
}

async function openLearningLanguageMenu(page: Page) {
	const trigger = page.getByTestId('sidebar-learning-language-trigger');
	await trigger.waitFor({ state: 'visible', timeout: 60_000 });
	await trigger.click();
	await page
		.getByRole('menuitem', { name: 'German' })
		.waitFor({ state: 'visible', timeout: 10_000 });
}

async function screenshot(page: Page, name: string) {
	const file = path.join(artifactsDir, label, `${name}.png`);
	await page.screenshot({ path: file, fullPage: false });
	console.log(`saved ${file}`);
}

async function captureDesktop(page: Page) {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('landing-v2-page').waitFor({ state: 'visible', timeout: 60_000 });
	await openLearningLanguageMenu(page);
	await screenshot(page, 'desktop-1440x900-switcher-open');
}

async function captureMobile(page: Page) {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByRole('button', { name: /open menu/i }).click();
	await page.getByTestId('sidebar').waitFor({ state: 'visible' });
	await openLearningLanguageMenu(page);
	await screenshot(page, 'mobile-390x844-switcher-open');
}

async function main() {
	mockUser = structuredClone(MOCK_USER);
	await mkdir(path.join(artifactsDir, label), { recursive: true });

	const browser = await chromium.launch();
	const context = await browser.newContext({
		colorScheme: 'light',
		reducedMotion: 'reduce'
	});
	await seedMockAuth(context);
	const page = await context.newPage();
	await installApiMocks(page);

	await captureDesktop(page);
	await captureMobile(page);

	await browser.close();
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
