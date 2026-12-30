/**
 * Full mocked conversation session evidence (not production).
 * Requires dev server: `make run` on localhost:5173
 *
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-session-highlight-evidence.mts
 */
import { chromium, type BrowserContext, type Locator, type Page } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
	AUDIT_CONVERSATION_ID,
	MOCK_AUDIT_CONVERSATION,
	MOCK_EVIDENCE_USER
} from './mock-audit-conversation.ts';

const label = process.env.EVIDENCE_LABEL ?? 'capture';
const expectSinglePopover = label === 'after-branch';
const artifactsDir = process.env.EVIDENCE_DIR ?? path.join('evidence', 'highlight-tooltips');
const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';

type FramePad = number | { top: number; right: number; bottom: number; left: number };
type FrameSpec = { id: number; label: string; locator: Locator; pad?: FramePad };
type ShotManifest = {
	file: string;
	viewport: { width: number; height: number };
	clip: { x: number; y: number; width: number; height: number } | null;
	frames: Array<{ id: number; label: string; x: number; y: number; width: number; height: number }>;
	meta: Record<string, string>;
};

async function installApiMocks(page: Page) {
	await page.route('**/api/v1/**', async (route) => {
		const request = route.request();
		const apiPath = new URL(request.url()).pathname.replace(/.*\/api\/v1/, '');
		const origin = new URL(page.url()).origin;

		let status = 200;
		let body: unknown = {};

		switch (apiPath) {
			case '/auth/otp-request':
			case '/auth/otp-verify':
				body = MOCK_EVIDENCE_USER;
				break;
			case '/users/me':
				body = MOCK_EVIDENCE_USER;
				break;
			case `/conversations/${AUDIT_CONVERSATION_ID}`:
				body = MOCK_AUDIT_CONVERSATION;
				break;
			case '/conversations/ongoing/user/find-used-phrases':
				body = { usedPhrases: [] };
				break;
			default:
				status = 404;
				body = { message: `Unmocked ${apiPath}`, status: 404 };
		}

		await route.fulfill({
			status,
			headers: {
				'access-control-allow-origin': origin,
				'access-control-allow-credentials': 'true',
				'content-type': 'application/json'
			},
			body: JSON.stringify(body)
		});
	});
}

async function seedMockAuth(context: BrowserContext) {
	await context.addInitScript((user) => {
		localStorage.setItem('ord_app_user', JSON.stringify(user));
	}, MOCK_EVIDENCE_USER);
}

async function openAuditSession(page: Page) {
	await page.goto(`${baseUrl}/conversations/${AUDIT_CONVERSATION_ID}`, {
		waitUntil: 'domcontentloaded'
	});
	await page.getByTestId('conversation-session-page').waitFor({ state: 'visible', timeout: 90_000 });
	await page.getByTestId('ai-message-0').waitFor({ state: 'visible', timeout: 90_000 });
	await page.getByTestId('words-to-include').waitFor({ state: 'visible', timeout: 90_000 });
}

async function openHighlightViaHover(page: Page, trigger: Locator) {
	const box = await trigger.boundingBox();

	if (!box) {
		throw new Error('Highlight trigger has no layout box');
	}

	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.waitForTimeout(450);

	const openPopover = page.locator('[data-popover-content][data-state="open"]').first();
	await openPopover.waitFor({ state: 'visible', timeout: 15_000 });

	return openPopover;
}

async function dismissPopoverViaMargin(page: Page, point = { x: 1320, y: 420 }) {
	const openPopover = page.locator('[data-popover-content][data-state="open"]').first();

	if (await openPopover.isVisible()) {
		await page.mouse.click(point.x, point.y);
		await page.waitForTimeout(250);
		await openPopover.waitFor({ state: 'hidden', timeout: 5_000 });
	}
}

async function getSessionClip(page: Page) {
	const hud = page.getByTestId('session-back-button');
	const composer = page.getByTestId('session-message-composer');
	const hudBox = await hud.boundingBox();
	const composerBox = await composer.boundingBox();

	if (!hudBox || !composerBox) {
		throw new Error('Could not measure session column for clip');
	}

	const x = Math.max(0, Math.min(hudBox.x, composerBox.x) - 12);
	const y = Math.max(0, hudBox.y - 8);
	const right = Math.max(hudBox.x + hudBox.width, composerBox.x + composerBox.width) + 12;
	const bottom = composerBox.y + composerBox.height + 12;
	const viewport = page.viewportSize();

	if (!viewport) {
		throw new Error('Could not read page viewport size');
	}

	return {
		x,
		y,
		width: Math.min(viewport.width - x, right - x),
		height: Math.min(viewport.height - y, bottom - y)
	};
}

async function collectFrames(
	page: Page,
	clip: { x: number; y: number; width: number; height: number } | null,
	specs: FrameSpec[]
) {
	const frames: ShotManifest['frames'] = [];

	for (const spec of specs) {
		const visible = await spec.locator.isVisible().catch(() => false);

		if (!visible) {
			continue;
		}

		const box = await spec.locator.boundingBox();

		if (!box) {
			continue;
		}

		const pad = spec.pad ?? 6;
		const padding = typeof pad === 'number' ? { top: pad, right: pad, bottom: pad, left: pad } : pad;
		let x = box.x - padding.left;
		let y = box.y - padding.top;
		const width = box.width + padding.left + padding.right;
		const height = box.height + padding.top + padding.bottom;

		if (clip) {
			x -= clip.x;
			y -= clip.y;
		}

		frames.push({ id: spec.id, label: spec.label, x, y, width, height });
	}

	return frames;
}

function pointFrame(
	id: number,
	label: string,
	point: { x: number; y: number },
	clip: ShotManifest['clip'],
	size = 48
): ShotManifest['frames'][number] {
	let x = point.x - size / 2;
	let y = point.y - size / 2;

	if (clip) {
		x -= clip.x;
		y -= clip.y;
	}

	return { id, label, x, y, width: size, height: size };
}

async function shot(
	page: Page,
	outDir: string,
	name: string,
	specs: FrameSpec[],
	meta: Record<string, string>,
	useClip = true,
	extraFrames: ShotManifest['frames'] = []
) {
	const clip = useClip ? await getSessionClip(page) : null;
	const file = `${name}.png`;
	const pathOnDisk = path.join(outDir, file);

	await page.screenshot({
		path: pathOnDisk,
		clip: clip ?? undefined,
		fullPage: false
	});

	const manifest: ShotManifest = {
		file,
		viewport: page.viewportSize() ?? { width: 1440, height: 900 },
		clip,
		frames: [...(await collectFrames(page, clip, specs)), ...extraFrames],
		meta
	};

	await writeFile(
		path.join(outDir, `${name}.manifest.json`),
		`${JSON.stringify(manifest, null, 2)}\n`
	);
	console.log(`saved ${pathOnDisk}`);

	return manifest;
}

async function captureDesktop(outDir: string) {
	const browser = await chromium.launch();
	const context = await browser.newContext({
		viewport: { width: 1440, height: 900 },
		colorScheme: 'light',
		reducedMotion: 'reduce'
	});

	await seedMockAuth(context);
	const page = await context.newPage();

	await installApiMocks(page);
	await openAuditSession(page);

	const dualHint = page.getByRole('button', { name: /have a chance to/i }).first();
	const aiBubble = page.getByTestId('ai-message-0');
	const relaxTrigger = page.getByRole('button', { name: /^relax\b/i }).first();
	const wordsRow = page.getByTestId('words-to-include');
	const longChip = wordsRow.getByTestId('word-to-include').filter({
		hasText: /entire weekend getaway/i
	});

	await shot(page, outDir, '01-highlights-and-punctuation', [
		{
			id: 1,
			label: 'Dual-hint highlight (icon count beside phrase)',
			locator: dualHint,
			pad: 8
		},
		{
			id: 2,
			label: '“relax” highlight and following “?” (spacing on main vs tight on branch)',
			locator: relaxTrigger,
			pad: { top: 8, right: 12, bottom: 36, left: 8 }
		}
	]);

	await shot(page, outDir, '02-words-to-include-chips', [
		{
			id: 1,
			label: 'Words to include chip row (long phrase readability)',
			locator: wordsRow
		},
		{
			id: 2,
			label: 'Long getaway phrase chip',
			locator: longChip,
			pad: 8
		}
	]);

	const popover = await openHighlightViaHover(page, dualHint);

	await shot(page, outDir, '03-hover-popover', [
		{ id: 1, label: 'Highlighted trigger phrase', locator: dualHint, pad: 8 },
		{ id: 2, label: 'Popover opened on pointer hover', locator: popover, pad: 6 }
	]);

	await dismissPopoverViaMargin(page);

	await openHighlightViaHover(page, dualHint);

	const unwind = page.getByRole('button', { name: /^unwind\b/i }).first();
	const unwindBox = await unwind.boundingBox();

	if (!unwindBox) {
		throw new Error('Unwind highlight not visible');
	}

	// Move off the first highlight so hover does not keep it open while opening the second.
	await page.mouse.move(unwindBox.x + unwindBox.width / 2, unwindBox.y + unwindBox.height / 2);
	await page.waitForTimeout(500);

	const openPopover = page.locator('[data-popover-content][data-state="open"]').first();
	await openPopover.waitFor({ state: 'visible', timeout: 5_000 });

	const openCount = await page.locator('[data-popover-content][data-state="open"]').count();

	if (expectSinglePopover && openCount !== 1) {
		throw new Error(`Expected exactly one open popover, found ${openCount}`);
	}

	await shot(
		page,
		outDir,
		'04-single-popover',
		[
			{ id: 1, label: 'Second highlight clicked while another was open', locator: unwind, pad: 8 },
			{
				id: 2,
				label: `Open popover count = ${openCount} (expected 1)`,
				locator: openPopover,
				pad: 6
			}
		],
		{ openPopoverCount: String(openCount) }
	);

	const activePopover = page.locator('[data-popover-content][data-state="open"]').first();

	if (!(await activePopover.isVisible())) {
		await unwind.click();
		await activePopover.waitFor({ state: 'visible', timeout: 5_000 });
	}

	const marginClick = { x: 1320, y: 420 };
	const clipBeforeDismiss = await getSessionClip(page);

	await page.mouse.click(marginClick.x, marginClick.y);
	await page.waitForTimeout(250);

	if (expectSinglePopover) {
		await activePopover.waitFor({ state: 'hidden', timeout: 5_000 });
	}

	await shot(
		page,
		outDir,
		'05-margin-dismiss',
		[
			{
				id: 2,
				label: expectSinglePopover
					? 'Inline highlights only — popover closed'
					: 'Session column after margin click (popover may stay open on main)',
				locator: aiBubble,
				pad: 4
			}
		],
		{},
		true,
		[
			pointFrame(
				1,
				'Right margin click position (empty area beside column)',
				marginClick,
				clipBeforeDismiss
			)
		]
	);

	await browser.close();
}

async function captureMobile(outDir: string) {
	const browser = await chromium.launch();
	const context = await browser.newContext({
		viewport: { width: 390, height: 844 },
		colorScheme: 'light',
		isMobile: true,
		hasTouch: true
	});

	await seedMockAuth(context);
	const page = await context.newPage();

	await installApiMocks(page);
	await openAuditSession(page);

	const dualHint = page
		.getByTestId('ai-message-0')
		.getByRole('button', { name: /have a chance to/i })
		.first();

	await dualHint.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);

	const tapBox = await dualHint.boundingBox();

	if (!tapBox) {
		throw new Error('Mobile highlight trigger missing');
	}

	await page.touchscreen.tap(tapBox.x + tapBox.width / 2, tapBox.y + tapBox.height / 2);
	await page.waitForTimeout(400);
	const popover = page.locator('[data-popover-content][data-state="open"]').first();
	await popover.waitFor({ state: 'visible', timeout: 15_000 });

	await shot(
		page,
		outDir,
		'06-mobile-tap-popover',
		[
			{ id: 1, label: 'Tap on inline highlight (mobile)', locator: dualHint, pad: 10 },
			{ id: 2, label: 'Popover after tap', locator: popover, pad: 6 }
		],
		{ viewport: '390x844', interaction: 'tap' },
		false
	);

	await browser.close();
}

async function main() {
	const outDir = path.join(artifactsDir, label);
	await mkdir(outDir, { recursive: true });

	await captureDesktop(outDir);
	await captureMobile(outDir);

	await writeFile(
		path.join(outDir, 'meta.json'),
		`${JSON.stringify(
			{
				label,
				data: 'mocked API — scripts/evidence/mock-audit-conversation.ts',
				url: `${baseUrl}/conversations/${AUDIT_CONVERSATION_ID}`,
				desktop: '1440x900 light',
				mobile: '390x844 light'
			},
			null,
			2
		)}\n`
	);
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
