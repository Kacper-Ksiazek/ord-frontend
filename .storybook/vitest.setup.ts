import { page } from 'vitest/browser';
import { afterEach, expect } from 'vitest';

/**
 * Visual regression for stories (docs/ai-rules/testing/storybook-stories.md, "Visual regression").
 *
 * After every story renders and its `play` finishes, the story canvas is compared against a
 * committed baseline in `.storybook/__screenshots__/<theme>/<story-id>.png`. Opt-in via
 * `VISUAL=1` (see `bun run test:visual`) because baselines are only valid for the pinned Linux
 * Playwright image; a plain `bun run test:storybook` on macOS is unaffected.
 *
 * Stories tagged `!visual` are skipped (animation or time dependent).
 */
const VISUAL = import.meta.env.VITE_VISUAL === '1';

/** Kills CSS animations, transitions and the text caret so frames are deterministic. */
const FREEZE_CSS = `
*, *::before, *::after {
	animation-duration: 0s !important;
	animation-delay: 0s !important;
	animation-iteration-count: 1 !important;
	transition-duration: 0s !important;
	transition-delay: 0s !important;
	caret-color: transparent !important;
	scroll-behavior: auto !important;
}
/* Shrink the capture to the story content instead of the whole viewport. */
html, body {
	height: auto !important;
	min-height: 0 !important;
}
body {
	display: flow-root;
	padding: 16px;
}
`;

if (VISUAL) {
	afterEach(async (ctx) => {
		const story = (ctx as { story?: { tags: string[]; globals: Record<string, unknown> } }).story;
		const storyId = ctx.task.meta.storyId as string | undefined;

		// Fail closed: a missing context means the addon changed, not that the story opted out.
		if (!story || !storyId) {
			throw new Error(
				`Visual regression: no story context for "${ctx.task.name}" (storyId: ${String(storyId)}). ` +
					'The addon-vitest integration may have changed.'
			);
		}

		if (!story.tags.includes('visual')) return;

		const theme = String(story.globals.theme ?? 'light');

		if (!document.getElementById('visual-freeze')) {
			const style = document.createElement('style');
			style.id = 'visual-freeze';
			style.textContent = FREEZE_CSS;
			document.head.append(style);
		}

		await document.fonts.ready;

		await expect.element(page.elementLocator(document.body)).toMatchScreenshot(`${theme}/${storyId}`);
	});
}
