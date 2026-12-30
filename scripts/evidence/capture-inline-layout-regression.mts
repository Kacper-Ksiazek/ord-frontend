/**
 * Layout regression evidence: inline highlights + words-to-include chips (mocked session).
 *
 *   EVIDENCE_LABEL=before-main bun run scripts/evidence/capture-inline-layout-regression.mts
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-inline-layout-regression.mts
 */
import { chromium, type Locator, type Page } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
	AUDIT_CONVERSATION_ID,
	MOCK_AUDIT_CONVERSATION,
	MOCK_EVIDENCE_USER
} from './mock-audit-conversation.ts';

const label = process.env.EVIDENCE_LABEL ?? 'capture';
const artifactsDir = path.join(
	process.env.EVIDENCE_DIR ?? '/opt/cursor/artifacts/inline-layout-regression',
	label
);
const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';

const VIEWPORTS = [
	{ width: 1440, height: 900, tag: '1440x900' },
	{ width: 680, height: 900, tag: '680x900' },
	{ width: 390, height: 844, tag: '390x844' }
] as const;

const BADGE_MARGIN = 12;
const BADGE_OFFSET = 28;
const BADGE_SIZE = 24;
const BADGE_PADDING = 4;
const BADGE_HEADROOM = BADGE_OFFSET + BADGE_SIZE + BADGE_PADDING;

type ShotManifest = {
	file: string;
	viewport: { width: number; height: number };
	clip: { x: number; y: number; width: number; height: number } | null;
	frames: Array<{ id: number; label: string; x: number; y: number; width: number; height: number }>;
	meta: Record<string, string>;
};

type FramePad = number | { top: number; right: number; bottom: number; left: number };

type FrameSpec = {
	id: number;
	label: string;
	locator: Locator;
	pad?: FramePad;
};

function expandPad(pad: FramePad = 6) {
	if (typeof pad === 'number') {
		return { top: pad, right: pad, bottom: pad, left: pad };
	}

	return pad;
}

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

async function openSession(page: Page) {
	await page.goto(`${baseUrl}/conversations/${AUDIT_CONVERSATION_ID}`, {
		waitUntil: 'domcontentloaded'
	});
	await page.getByTestId('conversation-session-page').waitFor({ state: 'visible', timeout: 90_000 });
	await page.getByTestId('ai-message-0').waitFor({ state: 'visible', timeout: 90_000 });
	await page.getByTestId('user-message-1').waitFor({ state: 'visible', timeout: 90_000 });
	await page.getByTestId('words-to-include').waitFor({ state: 'visible', timeout: 90_000 });
}

async function boxClip(
	boxes: Array<{ x: number; y: number; width: number; height: number }>,
	margin: number
) {
	if (boxes.length === 0) {
		return null;
	}

	const left = Math.min(...boxes.map((b) => b.x));
	const top = Math.min(...boxes.map((b) => b.y));
	const right = Math.max(...boxes.map((b) => b.x + b.width));
	const bottom = Math.max(...boxes.map((b) => b.y + b.height));

	return {
		x: Math.max(0, left - margin - BADGE_PADDING),
		y: Math.max(0, top - margin - BADGE_HEADROOM),
		width: right - left + margin * 2 + BADGE_PADDING * 2,
		height: bottom - top + margin * 2 + BADGE_HEADROOM + BADGE_PADDING
	};
}

async function collectFrames(
	clip: ShotManifest['clip'],
	specs: FrameSpec[]
): Promise<ShotManifest['frames']> {
	const frames: ShotManifest['frames'] = [];

	for (const spec of specs) {
		const box = await spec.locator.boundingBox();
		if (!box) continue;

		const pad = expandPad(spec.pad);
		let x = box.x - pad.left;
		let y = box.y - pad.top;
		const width = box.width + pad.left + pad.right;
		const height = box.height + pad.top + pad.bottom;

		if (clip) {
			x -= clip.x;
			y -= clip.y;
		}

		frames.push({ id: spec.id, label: spec.label, x, y, width, height });
	}

	return frames;
}

async function shot(
	page: Page,
	outDir: string,
	name: string,
	clip: ShotManifest['clip'],
	frameSpecs: FrameSpec[],
	meta: Record<string, string>
) {
	const frames = await collectFrames(clip, frameSpecs);
	const file = `${name}.png`;

	await page.screenshot({
		path: path.join(outDir, file),
		clip: clip ?? undefined
	});

	const manifest: ShotManifest = {
		file,
		viewport: page.viewportSize() ?? { width: 1440, height: 900 },
		clip,
		frames,
		meta
	};

	await writeFile(
		path.join(outDir, `${name}.manifest.json`),
		`${JSON.stringify(manifest, null, 2)}\n`
	);
	console.log(`saved ${path.join(outDir, file)}`);
}

async function openHighlightViaHover(page: Page, trigger: Locator) {
	const box = await trigger.boundingBox();
	if (!box) throw new Error('Highlight trigger missing layout box');
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.waitForTimeout(450);
	const popover = page.locator('[data-popover-content][data-state="open"]').first();
	await popover.waitFor({ state: 'visible', timeout: 15_000 });
	return popover;
}

async function captureViewport(outDir: string, viewport: (typeof VIEWPORTS)[number]) {
	const browser = await chromium.launch();
	const context = await browser.newContext({
		viewport: { width: viewport.width, height: viewport.height },
		colorScheme: 'light',
		reducedMotion: 'reduce'
	});

	await context.addInitScript((user) => {
		localStorage.setItem('ord_app_user', JSON.stringify(user));
	}, MOCK_EVIDENCE_USER);

	const page = await context.newPage();
	await installApiMocks(page);
	await openSession(page);

	const aiBody = page.getByTestId('ai-message-0').locator('.message-body');
	const userBody = page.getByTestId('user-message-1').locator('.message-body');
	const unwind = aiBody.getByRole('button', { name: /^unwind\b/i });
	const disappointing = aiBody.getByRole('button', { name: /^disappointing\b/i });
	const wordsRow = page.getByTestId('words-to-include');

	const shotDefs: Array<{ name: string; frameSpecs: FrameSpec[] }> = [
		{
			name: `ai-unwind-punct-${viewport.tag}`,
			frameSpecs: [
				{
					id: 1,
					label: 'AI line — “unwind” beside “!”',
					locator: unwind,
					pad: { top: 10, right: 40, bottom: 10, left: 40 }
				},
				{ id: 2, label: '“unwind” highlight trigger', locator: unwind, pad: 4 }
			]
		},
		{
			name: `ai-disappointing-punct-${viewport.tag}`,
			frameSpecs: [
				{
					id: 1,
					label: 'AI line — “disappointing” beside “?”',
					locator: disappointing,
					pad: 8
				}
			]
		},
		{
			name: `user-inline-highlights-${viewport.tag}`,
			frameSpecs: [{ id: 1, label: 'User message — inline highlights', locator: userBody, pad: 6 }]
		},
		{
			name: `words-chips-${viewport.tag}`,
			frameSpecs: [{ id: 1, label: 'Words to include — all chips visible', locator: wordsRow, pad: 8 }]
		}
	];

	for (const def of shotDefs) {
		await def.frameSpecs[0].locator.scrollIntoViewIfNeeded();
		await page.waitForTimeout(80);

		const boxes: Array<{ x: number; y: number; width: number; height: number }> = [];
		for (const spec of def.frameSpecs) {
			const box = await spec.locator.boundingBox();
			if (box) boxes.push(box);
		}
		const clip = await boxClip(boxes, BADGE_MARGIN);
		await shot(page, outDir, def.name, clip, def.frameSpecs, {
			label,
			viewport: viewport.tag,
			shot: def.name
		});
	}

	if (label === 'after-branch' && viewport.tag === '1440x900') {
		const popover = await openHighlightViaHover(page, unwind);
		const popoverSpecs: FrameSpec[] = [
			{ id: 1, label: '“unwind” highlight trigger', locator: unwind, pad: 4 },
			{ id: 2, label: 'Popover open on hover (#138)', locator: popover, pad: 6 }
		];
		const boxes: Array<{ x: number; y: number; width: number; height: number }> = [];
		for (const spec of popoverSpecs) {
			const box = await spec.locator.boundingBox();
			if (box) boxes.push(box);
		}
		const clip = await boxClip(boxes, BADGE_MARGIN);
		await shot(page, outDir, `hover-popover-${viewport.tag}`, clip, popoverSpecs, {
			label,
			viewport: viewport.tag,
			shot: 'hover-popover'
		});
	}

	await browser.close();
}

await mkdir(artifactsDir, { recursive: true });

for (const viewport of VIEWPORTS) {
	await captureViewport(artifactsDir, viewport);
}

console.log(`done → ${artifactsDir}`);
