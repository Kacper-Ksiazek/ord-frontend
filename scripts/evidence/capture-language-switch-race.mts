/**
 * Overlapping reconcile + user language PUT (mocked API).
 *
 *   EVIDENCE_LABEL=before-main bun run scripts/evidence/capture-language-switch-race.mts
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-language-switch-race.mts
 *
 * Then: python3 scripts/evidence/annotate-from-manifests.py docs/pr-evidence/language-switch-race/<label>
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
const RECONCILE_PUT_DELAY_MS = 2_500;

let mockUser = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'learner-mock@ord.test',
	name: 'Mock Learner (mocked data)',
	selectedLearningLanguage: 'FRENCH',
	nativeLanguage: 'POLISH',
	accountInitialized: true
};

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
					const reconcilePut =
						payload?.selectedLearningLanguage === 'ENGLISH' &&
						mockUser.selectedLearningLanguage === 'FRENCH';

					if (reconcilePut) {
						await new Promise((resolve) => setTimeout(resolve, RECONCILE_PUT_DELAY_MS));
					}

					if (payload?.selectedLearningLanguage) {
						mockUser = { ...mockUser, selectedLearningLanguage: payload.selectedLearningLanguage };
					}

					body = {
						selectedLearningLanguage: mockUser.selectedLearningLanguage
					};
				} else {
					status = 405;
					body = { message: 'Method not allowed' };
				}
				break;
			case '/words':
				body = {
					data: [],
					pagination: { page: 0, perPage: 6, totalResults: 0, totalPages: 0 }
				};
				break;
			case '/progress/overview':
				body = {
					level: 1,
					dailyStreak: 0,
					weeklyGoalProgress: 0,
					dailyGoalProgress: 0,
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
		{ user: mockUser }
	);
}

async function captureOverlapRace(page: Page) {
	mockUser = {
		id: '22222222-2222-4222-8222-222222222222',
		email: 'learner-mock@ord.test',
		name: 'Mock Learner (mocked data)',
		selectedLearningLanguage: 'FRENCH',
		nativeLanguage: 'POLISH',
		accountInitialized: true
	};

	await page.setViewportSize({ width: 1440, height: 900 });

	const reconcilePutStarted = page.waitForRequest((request) => {
		if (!request.url().includes('/users/me/selected-learning-language')) {
			return false;
		}

		if (request.method() !== 'PUT') {
			return false;
		}

		const body = request.postDataJSON() as { selectedLearningLanguage?: string };

		return body.selectedLearningLanguage === 'ENGLISH';
	});

	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await reconcilePutStarted;

	await page.getByTestId('sidebar-learning-language-trigger').click({ force: true });
	await page.getByRole('menuitem', { name: 'German', exact: true }).click({ force: true });

	const trigger = page.getByTestId('sidebar-learning-language-trigger');

	if (isBeforeMain) {
		await trigger.getByText('English', { exact: true }).waitFor({ state: 'visible', timeout: 20_000 });
	} else {
		await trigger.getByText('German', { exact: true }).waitFor({ state: 'visible', timeout: 20_000 });
	}

	await shot(
		page,
		'language-switch-race-desktop-1440x900',
		[
			{
				id: 1,
				label: 'Sidebar learning-language switcher (final state after overlap)',
				locator: '[data-testid="sidebar-learning-language-trigger"]'
			}
		],
		isBeforeMain
			? [
					'1. After forced German pick during slow reconcile PUT, switcher wrongly shows English (stale reconcile won)'
				]
			: ['1. After overlap, switcher stays on German — last user choice wins']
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
		await captureOverlapRace(page);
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