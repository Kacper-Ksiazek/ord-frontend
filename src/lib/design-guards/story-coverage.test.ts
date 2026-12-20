import { existsSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Story coverage guard (Storybook plan, guard 4). See `docs/ai-rules/testing/storybook-stories.md`.
 *
 * A "component" under `src/lib/components` is either:
 * - a **component folder**: `<group>/<name>/` that has a `.svelte` file directly inside it, or a
 *   top-level `<name>/` that contains `<name>.svelte`. It needs a `*.stories.svelte` directly inside it.
 * - a **single-file component**: a loose `<group>/<name>.svelte`. It needs a sibling
 *   `<name>.stories.svelte`.
 *
 * Folders without a direct `.svelte` file (e.g. `scores/constants`) are not components; a folder
 * holding a component is never searched deeper (sub-components are covered by its story).
 *
 * `MISSING_STORY_ALLOWLIST` lists what has no story yet. It may only shrink: adding a story to an
 * allowlisted entry fails this test until the entry is removed.
 */
const COMPONENTS_ROOT = resolve(import.meta.dirname, '../components');

/** Paths relative to `src/lib/components`; folders have no extension, single files end in `.svelte`. */
const MISSING_STORY_ALLOWLIST: readonly string[] = [
	'app-logo',
	'buttons/ai-action-button',
	'buttons/button',
	'buttons/icon-button',
	'cards/icon-card',
	'cards/line-chart-card',
	'charts/tanstack-chart',
	'forms/auto-height-textarea',
	'forms/dropdown-multi-select',
	'forms/dropdown-select',
	'forms/input',
	'keyboard/hotkey-kbd',
	'navigation/breadcrumb',
	'navigation/carousel',
	'navigation/tabs',
	'ord-logo',
	'playback-progress-bar',
	'scores/circular-progress-bar',
	'scores/rounded-boxes-score',
	'scores/score-box',
	'scores/score-diff-indicator',
	'utils/ai-skeleton.svelte',
	'utils/ai-text-skeleton',
	'utils/alert',
	'utils/ambient-background',
	'utils/badge',
	'utils/content-card.svelte',
	'utils/divider',
	'utils/loader',
	'utils/multi-step-form',
	'utils/page-content-container',
	'utils/play-text-audio',
	'utils/remote-image',
	'utils/scrollable-wrapper',
	'utils/selectable-card.svelte',
	'utils/skeleton.svelte',
	'utils/spinner',
	'utils/status-panel',
	'utils/text-with-three-dots-animation.svelte',
	'utils/toast'
];

const isStory = (name: string) => name.endsWith('.stories.svelte');
const isComponentFile = (name: string) => name.endsWith('.svelte') && !isStory(name);

interface ComponentEntry {
	/** Path relative to the components root. */
	key: string;
	hasStory: boolean;
}

function collect(dir: string, depth: number, out: ComponentEntry[]): void {
	const entries = readdirSync(dir, { withFileTypes: true });
	const files = entries.filter((e) => e.isFile()).map((e) => e.name);
	const key = relative(COMPONENTS_ROOT, dir);

	// A component folder: `<group>/<name>/` or `<name>/`, holding `.svelte` directly.
	if (depth >= 1 && files.some(isComponentFile) && (depth >= 2 || files.includes(`${key}.svelte`))) {
		out.push({ key, hasStory: files.some(isStory) });

		return;
	}

	for (const file of files.filter(isComponentFile)) {
		const base = file.slice(0, -'.svelte'.length);
		out.push({ key: join(key, file), hasStory: existsSync(join(dir, `${base}.stories.svelte`)) });
	}

	for (const entry of entries.filter((e) => e.isDirectory())) {
		collect(join(dir, entry.name), depth + 1, out);
	}
}

const components: ComponentEntry[] = [];
collect(COMPONENTS_ROOT, 0, components);

describe('story coverage', () => {
	it('finds components to check', () => {
		expect(components.length).toBeGreaterThan(0);
	});

	it('requires a colocated story for every component outside the allowlist', () => {
		const missing = components
			.filter((c) => !c.hasStory && !MISSING_STORY_ALLOWLIST.includes(c.key))
			.map((c) => c.key);

		expect(
			missing,
			`Add a colocated *.stories.svelte (see docs/ai-rules/testing/storybook-stories.md) for: ${missing.join(', ')}`
		).toEqual([]);
	});

	it('keeps the allowlist honest: remove entries that now have a story or no longer exist', () => {
		const byKey = new Map(components.map((c) => [c.key, c]));
		const stale = MISSING_STORY_ALLOWLIST.filter((key) => byKey.get(key)?.hasStory !== false);

		expect(
			stale,
			`Remove from MISSING_STORY_ALLOWLIST in story-coverage.test.ts (story added or component gone): ${stale.join(', ')}`
		).toEqual([]);
	});
});
