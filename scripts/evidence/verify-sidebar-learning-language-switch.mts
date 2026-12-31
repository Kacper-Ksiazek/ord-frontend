/**
 * Regression: switching between own languages persists after reload (mocked API).
 */
import { chromium } from 'playwright';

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

async function main() {
	const browser = await chromium.launch();
	const context = await browser.newContext();
	await context.addInitScript((user) => {
		localStorage.setItem('ord_app_user', JSON.stringify(user));
	}, MOCK_USER);
	const page = await context.newPage();

	await page.route('**/api/v1/**', async (route) => {
		const apiPath = new URL(route.request().url()).pathname.replace(/.*\/api\/v1/, '');
		const origin = new URL(page.url()).origin;
		const headers = {
			'access-control-allow-origin': origin,
			'access-control-allow-credentials': 'true'
		};

		let body: unknown = {};

		if (apiPath === '/users/me') {
			body = mockUser;
		} else if (apiPath === '/language-proficiencies') {
			body = MOCK_PROFICIENCIES;
		} else if (
			apiPath === '/users/me/selected-learning-language' &&
			route.request().method() === 'PUT'
		) {
			const payload = route.request().postDataJSON() as { selectedLearningLanguage: string };
			mockUser = { ...mockUser, selectedLearningLanguage: payload.selectedLearningLanguage };
			body = {
				name: mockUser.name,
				email: mockUser.email,
				nativeLanguage: mockUser.nativeLanguage,
				isAccountInitialized: true,
				timezone: 'Europe/Warsaw',
				selectedLearningLanguage: mockUser.selectedLearningLanguage
			};
		} else if (apiPath === '/words') {
			body = { data: [], pagination: { page: 0, perPage: 6, totalResults: 0, totalPages: 0 } };
		} else if (apiPath.startsWith('/progress')) {
			body = apiPath.includes('events') ? { events: [] } : { dailyStreak: 0 };
		}

		await route.fulfill({
			status: 200,
			headers,
			contentType: 'application/json',
			body: JSON.stringify(body)
		});
	});

	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('sidebar-learning-language-trigger').click();
	await page.getByRole('menuitem', { name: 'German' }).click();
	await page.waitForTimeout(400);
	await page.reload({ waitUntil: 'domcontentloaded' });

	const label = await page.getByTestId('sidebar-learning-language-trigger').innerText();
	if (!label.includes('German')) {
		throw new Error(`Expected German after reload, got: ${label}`);
	}

	console.log('OK: German persisted after reload (mocked API)');
	await browser.close();
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
