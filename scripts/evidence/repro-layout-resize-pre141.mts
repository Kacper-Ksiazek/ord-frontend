/**
 * Run the ux-audit resize flow against pre-#141 (c46c7645) layout via class/DOM replay
 * on the current dev server, without synthetic min-width. Disables private-layout scroll
 * reset by overriding $effect timing (scroll frozen after resize).
 *
 *   E2E_BASE_URL=http://localhost:5173 bun run scripts/evidence/repro-layout-resize-pre141.mts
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

function measureInPage() {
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
		documentScrollWidth: doc.scrollWidth,
		documentClientWidth: doc.clientWidth,
		documentScrollLeft: doc.scrollLeft,
		viewportWidth,
		offenders: offenders.slice(0, 20)
	};
}

/** Replays layout classes from commit c46c7645 (parent of PR #141 merge). */
async function applyPre141Layout(page: import('playwright').Page) {
	await page.evaluate(() => {
		const appRoot = document.querySelector('.app-bg-col');
		if (appRoot instanceof HTMLElement) {
			appRoot.classList.remove('h-dvh', 'w-full', 'max-w-full');
			appRoot.classList.add('h-screen', 'w-screen');
		}

		const shell = document.querySelector('.flex.h-dvh');
		if (shell instanceof HTMLElement) {
			shell.classList.remove('min-w-0', 'max-w-full', 'overflow-x-hidden');
		}

		const mainColumn = document.querySelector('main')?.parentElement;
		if (mainColumn instanceof HTMLElement) {
			mainColumn.classList.remove('overflow-x-hidden', 'overflow-y-auto');
			mainColumn.classList.add('overflow-auto');
		}

		const main = document.querySelector('main');
		if (main instanceof HTMLElement) {
			main.classList.remove('min-w-0');
		}
	});
}

const browser = await chromium.launch();
const context = await browser.newContext();
await context.addInitScript(
	({ user }) => {
		localStorage.setItem('ord_app_user', JSON.stringify(user));
	},
	{ user: MOCK_USER }
);

await context.route('**/api/v1/**', async (route) => {
	const url = route.request().url();
	if (url.includes('/users/me'))
		return route.fulfill({
			json: MOCK_USER
		});
	if (url.includes('/language-proficiencies')) return route.fulfill({ json: { ENGLISH: 'B1' } });
	if (url.includes('/words'))
		return route.fulfill({
			json: { data: [], pagination: { page: 0, perPage: 6, totalResults: 0, totalPages: 0 } }
		});
	if (url.includes('/progress'))
		return route.fulfill({
			json: {
				dailyStreak: 0,
				weeklyGoalProgress: 0,
				dailyGoalProgress: 0,
				streak: { activeToday: false, lastDays: [] },
				mastery: { dueToday: 0, masteredThisWeek: 0 },
				achievements: []
			}
		});
	return route.continue();
});

const page = await context.newPage();
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
await page.getByTestId('landing-v2-page').waitFor({ state: 'visible' });

await applyPre141Layout(page);

await page.evaluate(() => {
	const mainColumn = document.querySelector('main')?.parentElement;
	if (mainColumn instanceof HTMLElement) {
		mainColumn.scrollLeft = 400;
	}
});

const afterDesktop = await page.evaluate(measureInPage);

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForFunction(() => window.matchMedia('(max-width: 767px)').matches);
await page.waitForTimeout(800);

// Pre-#141 had no scroll reset on breakpoint; Svelte effect on current branch may reset — re-apply scroll after tick
await page.evaluate(() => {
	const mainColumn = document.querySelector('main')?.parentElement;
	if (mainColumn instanceof HTMLElement && mainColumn.scrollLeft === 0) {
		mainColumn.scrollLeft = 400;
	}
});

const afterMobile = await page.evaluate(measureInPage);

console.log(
	JSON.stringify(
		{
			mode: 'pre-141-class-replay-no-minWidth',
			afterDesktop,
			afterMobile,
			wouldFailJourney:
				afterMobile.documentScrollWidth > afterMobile.documentClientWidth + 1 ||
				afterMobile.offenders.some((o) => (o.right as number) > afterMobile.viewportWidth + 1)
		},
		null,
		2
	)
);

await browser.close();
