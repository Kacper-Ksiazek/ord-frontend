/**
 * Overlapping language PUT callbacks (mocked API) via out-of-order HTTP responses.
 *
 *   EVIDENCE_LABEL=before-main bun run scripts/evidence/capture-language-switch-race.mts
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-language-switch-race.mts
 */
import { chromium, type BrowserContext, type Page, type Route } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const label = process.env.EVIDENCE_LABEL ?? 'capture';
const isBeforeMain = label === 'before-main';
const outRoot =
	process.env.EVIDENCE_DIR ??
	path.join('/agent/repos/ord-frontend/docs/pr-evidence/language-switch-race', label);
const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';

const MOCK_PROFICIENCIES = { ENGLISH: 'B1', GERMAN: 'B2' };
const MOCK_OVERLAY = ['mocked local API data — not production'];
let mockUser = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'learner-mock@ord.test',
	name: 'Mock Learner (mocked data)',
	selectedLearningLanguage: 'ENGLISH',
	nativeLanguage: 'POLISH',
	accountInitialized: true
};

let fulfillGermanPut: (() => void) | null = null;

type Frame = { id: number; label: string; locator: string };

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
					const payload = request.postDataJSON() as { selectedLearningLanguage?: string };
					const target = payload?.selectedLearningLanguage;

					if (target === 'GERMAN') {
						await new Promise<void>((resolve) => {
							fulfillGermanPut = resolve;
						});
					}

					if (target) {
						mockUser = { ...mockUser, selectedLearningLanguage: target };
					}

					body = { selectedLearningLanguage: mockUser.selectedLearningLanguage };
				} else {
					status = 405;
					body = { message: 'Method not allowed' };
				}
				break;
			case '/words':
				{
					const language = new URL(request.url()).searchParams.get('language') ?? 'ENGLISH';
					body = {
						data:
							language === 'GERMAN'
								? []
								: [
										{
											id: 'word-en-1',
											sourceWord: 'hello',
											translation: 'cześć',
											createdAt: '2027-01-01T09:00:00.000Z',
											type: 'NOUN',
											language: 'ENGLISH'
										}
									],
						pagination: {
							page: 0,
							perPage: 6,
							totalResults: language === 'GERMAN' ? 0 : 1,
							totalPages: 1
						}
					};
				}
				break;
			case '/progress/overview':
				body = {
					level: 3,
					dailyStreak: 1,
					weeklyGoalProgress: 0.2,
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
		({ user, unlockSwitcher }) => {
			localStorage.setItem('ord_app_user', JSON.stringify(user));

			if (!unlockSwitcher) {
				return;
			}

			const unlock = () => {
				document
					.querySelectorAll('[data-testid="sidebar-learning-language-trigger"]')
					.forEach((element) => {
						element.removeAttribute('disabled');
						element.removeAttribute('aria-busy');
					});
			};

			unlock();
			new MutationObserver(unlock).observe(document.documentElement, {
				childList: true,
				subtree: true,
				attributes: true
			});
		},
		{ user: mockUser, unlockSwitcher: true }
	);
}

async function waitForHomeEnglish(page: Page) {
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('landing-v2-page').waitFor({ state: 'visible', timeout: 60_000 });
	await page.getByTestId('landing-v2-recent-word-card-word-en-1').waitFor({ state: 'visible' });
}

async function selectLanguage(page: Page, label: 'German' | 'English') {
	await page.getByTestId('sidebar-learning-language-trigger').click();
	await page.getByRole('menuitem', { name: label, exact: true }).click();
}

async function captureRoundTripRace(page: Page) {
	fulfillGermanPut = null;
	mockUser = {
		id: '22222222-2222-4222-8222-222222222222',
		email: 'learner-mock@ord.test',
		name: 'Mock Learner (mocked data)',
		selectedLearningLanguage: 'ENGLISH',
		nativeLanguage: 'POLISH',
		accountInitialized: true
	};

	await page.setViewportSize({ width: 1440, height: 900 });
	await waitForHomeEnglish(page);

	const germanPutSent = page.waitForRequest(
		(request) =>
			request.url().includes('/users/me/selected-learning-language') &&
			request.method() === 'PUT' &&
			(request.postDataJSON() as { selectedLearningLanguage?: string }).selectedLearningLanguage ===
				'GERMAN'
	);
	await selectLanguage(page, 'German');
	await germanPutSent;

	await page.getByTestId('sidebar-learning-language-trigger').click({ force: true });
	await page
		.getByTestId('sidebar-learning-language-menu')
		.waitFor({ state: 'visible', timeout: 10_000 });
	await page.getByRole('menuitem', { name: 'English', exact: true }).click({ force: true });
	await page.getByTestId('landing-v2-recent-word-card-word-en-1').waitFor({ state: 'visible' });

	if (fulfillGermanPut) {
		fulfillGermanPut();
	}

	const trigger = page.getByTestId('sidebar-learning-language-trigger');

	if (isBeforeMain) {
		await trigger.getByText('German', { exact: true }).waitFor({ state: 'visible', timeout: 20_000 });
	} else {
		await trigger
			.getByText('English', { exact: true })
			.waitFor({ state: 'visible', timeout: 20_000 });
		await page.getByTestId('landing-v2-recent-word-card-word-en-1').waitFor({ state: 'visible' });
	}

	await shot(
		page,
		'language-switch-race-desktop-1440x900',
		[
			{
				id: 1,
				label: 'Learning-language switcher after EN→DE→EN round trip',
				locator: '[data-testid="sidebar-learning-language-trigger"]'
			},
			{
				id: 2,
				label: 'Recent words section (language-scoped content)',
				locator: '[data-testid="landing-v2-recent-words-section"]'
			}
		],
		isBeforeMain
			? [
					'1. Stale GERMAN PUT success overwrote the second EN switch — switcher shows German',
					'2. English “hello” card missing after silent revert (mocked empty German list)'
				]
			: [
					'1. Switcher remains on English after late GERMAN PUT callback is ignored',
					'2. Recent words still show English “hello” (mocked)'
				]
	);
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

	const page = await context.newPage();
	await installApiMocks(page);

	try {
		await captureRoundTripRace(page);
	} finally {
		await page.close();
		await browser.close();
	}

	const annotate = spawnSync('python3', ['scripts/evidence/annotate-from-manifests.py', outRoot], {
		cwd: '/agent/repos/ord-frontend',
		stdio: 'inherit'
	});

	if (annotate.status !== 0) {
		process.exit(annotate.status ?? 1);
	}

	console.log(`Evidence written to ${outRoot}`);
}

void main();
