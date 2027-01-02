/**
 * Local overflow diagnosis (mocked API). Run with dev server on E2E_BASE_URL.
 *
 *   bun run scripts/evidence/diagnose-layout-overflow.mts
 *   BROKEN=1 bun run scripts/evidence/diagnose-layout-overflow.mts
 */
import { chromium } from 'playwright';

const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';
const broken = process.env.BROKEN === '1';

async function mockRoutes(context: import('playwright').BrowserContext) {
	await context.route('**/api/v1/**', async (route) => {
		const url = route.request().url();
		if (url.includes('/users/me') && route.request().method() === 'GET') {
			return route.fulfill({
				json: {
					id: '22222222-2222-4222-8222-222222222222',
					email: 'learner-mock@ord.test',
					name: 'Mock Learner',
					selectedLearningLanguage: 'ENGLISH',
					nativeLanguage: 'POLISH',
					accountInitialized: true
				}
			});
		}
		if (url.includes('/language-proficiencies')) {
			return route.fulfill({ json: { ENGLISH: 'B1', GERMAN: 'B2' } });
		}
		if (url.includes('/words')) {
			return route.fulfill({
				json: {
					data: [],
					pagination: { page: 0, perPage: 6, totalResults: 0, totalPages: 0 }
				}
			});
		}
		if (url.includes('/learning-progress')) {
			return route.fulfill({
				json: {
					level: 1,
					totalXp: 0,
					xpTowardsNextLevel: 0,
					xpRequiredForNextLevel: 1,
					currentStreakDays: 0,
					bestStreakDays: 0,
					xpEarnedToday: 0
				}
			});
		}
		return route.continue();
	});
}

const measureFn = () => {
	const viewportWidth = document.documentElement.clientWidth;
	const doc = document.documentElement;
	const offenders: Array<Record<string, unknown>> = [];

	const visit = (el: Element) => {
		if (!(el instanceof HTMLElement)) return;
		const style = getComputedStyle(el);
		if (style.display === 'none' || style.visibility === 'hidden') return;
		const rect = el.getBoundingClientRect();
		if (rect.width < 2 || rect.height < 2) {
			for (const child of el.children) visit(child);
			return;
		}
		if (rect.right > viewportWidth + 1) {
			offenders.push({
				tag: el.tagName.toLowerCase(),
				testId: el.getAttribute('data-testid'),
				className: String(el.className).slice(0, 100),
				right: Math.round(rect.right),
				width: Math.round(rect.width)
			});
		}
		for (const child of el.children) visit(child);
	};

	const root = document.querySelector('.app-bg-col') ?? document.body;
	visit(root);

	offenders.sort((a, b) => (b.right as number) - (a.right as number));

	return {
		scrollWidth: doc.scrollWidth,
		clientWidth: doc.clientWidth,
		scrollLeft: doc.scrollLeft,
		viewportWidth,
		offenders: offenders.slice(0, 15)
	};
};

const MOCK_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'learner-mock@ord.test',
	name: 'Mock Learner',
	selectedLearningLanguage: 'ENGLISH',
	nativeLanguage: 'POLISH',
	accountInitialized: true
};

const browser = await chromium.launch();
const context = await browser.newContext();
await context.addInitScript(
	({ user }) => {
		localStorage.setItem('ord_app_user', JSON.stringify(user));
	},
	{ user: MOCK_USER }
);
await mockRoutes(context);
const page = await context.newPage();

await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
await page.getByTestId('landing-v2-page').waitFor({ state: 'visible' });

if (broken) {
	await page.evaluate(() => {
		const appRoot = document.querySelector('.app-bg-col');
		if (appRoot instanceof HTMLElement) {
			appRoot.classList.remove('w-full', 'max-w-full');
			appRoot.classList.add('w-screen');
		}
		const shell = document.querySelector('.flex.h-dvh');
		if (shell instanceof HTMLElement) {
			shell.classList.remove('overflow-x-hidden', 'max-w-full', 'min-w-0');
		}
		const mainColumn = document.querySelector('main')?.parentElement;
		if (mainColumn instanceof HTMLElement) {
			mainColumn.classList.remove('overflow-x-hidden');
			mainColumn.classList.add('overflow-auto');
			mainColumn.scrollLeft = 600;
		}
		if (mainColumn instanceof HTMLElement) {
			// Freeze scrollLeft across resize (simulates pre-fix: no reset on breakpoint).
			mainColumn.dataset.freezeScroll = '1';
		}
	});
} else {
	await page.evaluate(() => {
		const mainColumn = document.querySelector('main')?.parentElement;
		if (mainColumn instanceof HTMLElement) mainColumn.scrollLeft = 400;
	});
}

await page.setViewportSize({ width: 390, height: 844 });

if (broken) {
	await page.evaluate(() => {
		const mainColumn = document.querySelector('main')?.parentElement;
		if (mainColumn instanceof HTMLElement && mainColumn.dataset.freezeScroll) {
			mainColumn.scrollLeft = 600;
		}
		document.documentElement.scrollLeft = 0;
		document.body.scrollLeft = 0;
	});
}
await page.waitForFunction(() => window.matchMedia('(max-width: 767px)').matches);
await page.waitForTimeout(500);

const report = await page.evaluate(measureFn);
console.log(JSON.stringify({ broken, ...report }, null, 2));

await browser.close();
