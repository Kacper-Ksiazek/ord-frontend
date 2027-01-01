/**
 * Evidence: layout overflow root-cause fix (mocked API).
 *
 *   bun run scripts/evidence/capture-layout-overflow-root-cause.mts before
 *   bun run scripts/evidence/capture-layout-overflow-root-cause.mts after
 */
import { chromium, type BrowserContext, type Page, type Route } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const mode = process.argv[2] === 'before' ? 'before' : 'after';
const outRoot = path.join(
	'/agent/repos/ord-frontend/docs/pr-evidence/layout-overflow-root-cause',
	mode
);
const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';

const MOCK_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'learner-mock@ord.test',
	name: 'Mock Learner (mocked data)',
	selectedLearningLanguage: 'ENGLISH',
	nativeLanguage: 'POLISH',
	accountInitialized: true
};

async function installApiMocks(page: Page) {
	await page.route('**/api/v1/**', async (route: Route) => {
		const request = route.request();
		const apiPath = new URL(request.url()).pathname.replace(/.*\/api\/v1/, '');
		const origin = new URL(page.url()).origin;
		const headers = {
			'access-control-allow-origin': origin,
			'access-control-allow-credentials': 'true'
		};

		let body: unknown = {};
		switch (apiPath) {
			case '/users/me':
				body = MOCK_USER;
				break;
			case '/language-proficiencies':
				body = { ENGLISH: 'B1', GERMAN: 'B2' };
				break;
			case '/words':
				body = {
					data: [],
					pagination: { page: 0, perPage: 6, totalResults: 0, totalPages: 0 }
				};
				break;
			case '/progress/overview':
				body = {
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
			status: 200,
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

async function applyLayoutMode(page: Page) {
	if (mode === 'before') {
		await page.evaluate(() => {
			const appRoot = document.querySelector('.app-bg-col');
			if (appRoot instanceof HTMLElement) {
				appRoot.classList.remove('w-full', 'max-w-full');
				appRoot.classList.add('w-screen');
				appRoot.style.minWidth = '1280px';
			}
			const shell = document.querySelector('.flex.h-dvh');
			if (shell instanceof HTMLElement) {
				shell.classList.remove('min-w-0', 'max-w-full', 'overflow-x-hidden');
			}
			const mainColumn = document.querySelector('main')?.parentElement;
			if (mainColumn instanceof HTMLElement) {
				mainColumn.classList.remove('overflow-x-hidden');
				mainColumn.classList.add('overflow-auto');
			}
			document.querySelector('main')?.classList.remove('min-w-0');
		});
	}
}

async function captureResize(page: Page) {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('landing-v2-page').waitFor({ state: 'visible' });

	await page.evaluate(() => {
		const mainColumn = document.querySelector('main')?.parentElement;
		if (mainColumn instanceof HTMLElement) {
			mainColumn.scrollLeft = 400;
		}
	});

	await applyLayoutMode(page);

	await page.setViewportSize({ width: 390, height: 844 });
	await page.waitForFunction(() => window.matchMedia('(max-width: 767px)').matches);
	await page.waitForTimeout(400);

	const metrics = await page.evaluate(() => {
		const doc = document.documentElement;
		const appRoot = document.querySelector('.app-bg-col');
		const rootBox = appRoot?.getBoundingClientRect();

		return {
			scrollWidth: doc.scrollWidth,
			clientWidth: doc.clientWidth,
			scrollLeft: doc.scrollLeft,
			appRootRight: rootBox ? Math.round(rootBox.right) : null,
			appRootWidth: rootBox ? Math.round(rootBox.width) : null
		};
	});

	const overflow = metrics.scrollWidth > metrics.clientWidth + 1;
	const name = 'mobile-after-resize-390x844';

	const frames = [
		{
			id: 1,
			label:
				mode === 'before'
					? 'App shell (.app-bg-col) wider than viewport after resize (pre-fix classes)'
					: 'App shell (.app-bg-col) constrained to viewport width after root-cause fixes',
			locator: '.app-bg-col'
		}
	];

	const legend =
		mode === 'before'
			? [
					`1. After desktop→mobile resize, app shell stays ${metrics.appRootWidth ?? '—'}px wide (document scrollWidth ${metrics.scrollWidth}px vs viewport ${metrics.clientWidth}px) — mocked data`
				]
			: [
					`1. Same resize steps: app shell fits ${metrics.clientWidth}px viewport (scrollWidth ${metrics.scrollWidth}px) — mocked data`
				];

	const overlay = [
		`document.scrollWidth=${metrics.scrollWidth}`,
		`document.clientWidth=${metrics.clientWidth}`,
		`document.scrollLeft=${metrics.scrollLeft}`,
		`.app-bg-col width=${metrics.appRootWidth}`,
		`overflow=${overflow}`
	];

	await mkdir(outRoot, { recursive: true });
	await page.screenshot({ path: path.join(outRoot, `${name}.png`) });

	const manifestFrames: Array<Record<string, unknown>> = [];
	for (const frame of frames) {
		const el = page.locator(frame.locator).first();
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
		path.join(outRoot, `${name}.manifest.json`),
		`${JSON.stringify({ file: `${name}.png`, frames: manifestFrames, legend, overlay }, null, '\t')}\n`
	);

	console.log(`saved ${path.join(outRoot, `${name}.png`)}`);
}

await mkdir(outRoot, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext();
await seedAuth(context);
const page = await context.newPage();
await installApiMocks(page);
await captureResize(page);
await browser.close();

const annotate = spawnSync('python3', ['scripts/evidence/annotate-from-manifests.py', outRoot], {
	cwd: '/agent/repos/ord-frontend',
	stdio: 'inherit'
});
if (annotate.status !== 0) process.exit(annotate.status ?? 1);
