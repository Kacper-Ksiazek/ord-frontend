# Storybook stories: colocated Svelte CSF, typed args, tested in CI

Stories are colocated `<component-name>.stories.svelte` files written in `@storybook/addon-svelte-csf`
v5 (no legacy template): a `<script module>` calling `defineMeta`, then `<Story>` blocks. Every story
also runs as a Vitest browser test (render smoke + axe a11y) in light **and** dark
(`bun run test:storybook`, CI job `storybook`), so a story is a test you can look at. See
"Visual regression" below for the screenshot baselines.

## When a story is required

- **Shared components in `$lib/components/`** — yes, when the component is added or its API changes.
- **Foundations** (tokens, typography, radius, elevation) — colocated in `src/lib/styles/`.
- **Feature components** — only when they have three or more visual states or need feature context
  to render (e.g. conversation messages). Never for screens, pages, or one-off layout pieces (see
  `general/proportionality-for-small-team.md`).

## Sidebar taxonomy (explicit `title`)

| Prefix                      | For                                                                                          |
| --------------------------- | -------------------------------------------------------------------------------------------- |
| `Start here` (MDX)          | Language in five lines, how to run, links to `design/` rules (no copies)                     |
| `Foundations/<Topic>`       | Colors, Typography, Shape & Elevation, Spacing & Rhythm, Motion                              |
| `Components/<Group>/<Name>` | `$lib/components` — Buttons, Forms, Layout, Navigation, Feedback, Data Display, Media, Brand |
| `Patterns/<Pattern>`        | Compositions from `design/patterns/` (states, toasts, page layout)                           |
| `Features/<Feature>/<Name>` | Feature components that meet the bar above                                                   |

`Patterns/*` stories live in `src/lib/components/patterns/` (`<name>.stories.svelte` plus
`patterns.fixtures.ts` for plain English fixture data). A pattern story belongs there when it
documents a **composition** of shared `$lib/components` primitives and plain markup per
`design/patterns/*`; it has no `component` in `defineMeta`, never imports `$lib/features/*`, and the
folder holds no `.svelte` files besides stories (so the coverage guard ignores it). `Patterns/Reference
page` is the visual target for screen migrations.

Group membership: **Feedback** = alert, status panel, toast, loader, spinner, skeletons, three-dots
text; **Data Display** = badge, pill, progress bars, scores, cards, charts; **Media** = remote image,
ambient background, play-text-audio; **Brand** = app and ORD logos.

Sidebar order (Start here, Foundations, Components, Patterns, Features) is set by
`parameters.options.storySort` in `.storybook/preview.ts`; MDX docs live next to the stories they
describe and are matched by the `.mdx` glob in `.storybook/main.ts`.

## Guards (run in `bun run test`, so in `make ci`)

Both live in `src/lib/design-guards/` as server Vitest tests.

- **Story coverage** (`story-coverage.test.ts`): every component under `src/lib/components` needs a
  story. A component is a folder `<group>/<name>/` with a `.svelte` file directly inside, or a
  top-level `<name>/` that contains `<name>.svelte`; it needs a `*.stories.svelte` in that folder; or a loose `<group>/<name>.svelte`, which
  needs a sibling `<name>.stories.svelte`. Components without a story are listed in
  `MISSING_STORY_ALLOWLIST` in that file (currently empty: keep it that way, the guard stays). **The list may only shrink**: adding a story to an entry
  makes the test fail until you delete the entry; a new component without a story fails outright.
- **Class ratchet** (`class-ratchet.test.ts`): counts off-scale classes per file in `src/**/*.svelte`
  (`rounded-md|lg|xl|2xl|3xl`, `rounded-[…]`, `primary|secondary-<n>` colors, `shadow-sm|md|lg|xl`)
  against `class-ratchet.baseline.json`. A higher count fails (use the on-scale token). A lower
  count also fails, to make you tighten the baseline: run `UPDATE_BASELINE=1 bun run test:server`
  and commit the JSON. `UPDATE_BASELINE=1` refuses to raise a count; `UPDATE_BASELINE=force` writes
  any count and is only for seeding a newly added pattern.

## Visual regression

Every story (light and dark) is also screenshot-compared against a committed baseline using Vitest
browser `toMatchScreenshot` (`pixelmatch`). One global `afterEach` in `.storybook/vitest.setup.ts`
does it, so stories need no extra code. Baselines live in one central directory:
`.storybook/__screenshots__/<theme>/<story-id>.png`.

- **Linux only, opt-in.** Baselines are valid only for the pinned Playwright image
  (`mcr.microsoft.com/playwright:v<playwright version>-noble`, `linux/amd64`). The hook is off unless
  `VISUAL=1`, so `bun run test:storybook` on a laptop never compares pixels.
- **What applies to every run vs only `VISUAL=1`:** always (also `test:storybook`): Chromium runs with
  `prefers-reduced-motion: reduce` and a fixed 1280x800 viewport (this makes smoke runs more stable
  too). Only under `VISUAL=1`: the screenshot assertion, the injected freeze CSS (animations,
  transitions, caret), body shrink-wrapping and the 2-worker cap.
- **Run / update locally** (Docker wrapper, same image as CI job `visual`): `make test-visual`,
  `make test-visual-update` (`scripts/visual-docker.sh test|update`). Never generate baselines on
  macOS, and never with bare `bun run test:visual:update` outside the image.
- **CI** (job `visual`) runs `bun run test:visual` in the same image; on failure the diff images
  (`.storybook/__screenshots__-diff/`, git-ignored) are uploaded as the `visual-diffs` artifact.
- **When to update baselines:** only when the visual change is intended (new story, token or
  component change, copy change). Run `make test-visual-update`, then review every changed PNG in the
  diff before committing; baseline changes belong in the same commit as the change that caused them.
  A baseline diff you cannot explain is a regression: fix the code, do not update.
- **Reviewing a failure:** open the artifact (or `.storybook/__screenshots__-diff/<theme>/`): it holds
  the actual and diff images (the reference is the committed baseline).
- **Tolerance:** `pixelmatch` per-pixel threshold `0.2` (absorbs anti-aliasing) and at most `0.1%`
  mismatched pixels (`vite.config.ts`). Do not raise it to hide a real change.
- **Determinism:** animations and transitions are frozen via injected CSS, the browser runs with
  `prefers-reduced-motion: reduce`, the caret is hidden, `document.fonts.ready` is awaited and the
  viewport is fixed at 1280x800. Stories must not depend on `Date.now()`, `Math.random()` or network.
- **Currently opted out:** `Carousel / Playground` (scroll animation after a click) and all
  `Circular progress bar` stories (JS tween).
- **Opt out with `tags: ['!visual']`** (on `defineMeta` or a single `<Story>`) for stories that are
  animation- or time-driven (spinner, loader, toast, tween-based progress). The story still runs as a
  smoke + a11y test; only the screenshot is skipped. Prefer making the story deterministic first.

## Story shape

- `defineMeta` sets `component`, `tags: ['autodocs']`, and real `args` / `argTypes` — no `as any`.
- One **Playground** story driven by args (controls), plus a **Variants** / **States** story for the
  matrix. Interactive components add a `play` function for their key interaction.
- Theme, locale and the tooltip provider come from the global toolbar decorator in `.storybook/`.
  Do not render `ThemeSwitcher` / `LanguagePicker` inside stories, and do not add `$lib` decorators.
- Position with `parameters.layout` (`'centered'` default, `'padded'`, `'fullscreen'`) — not a
  wrapper decorator.
- Storybook plumbing lives in `.storybook/`; feature fixtures and context providers for stories go
  in `<feature>/testing/storybook/`.
- A11y violations fail the test. Only known, tracked token debt may set `a11y: { test: 'todo' }`,
  with a comment naming the violation.
- Import the component through the local barrel (`./index`).

## Good

```svelte
<!-- src/lib/components/buttons/button/button.stories.svelte -->
<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { fn } from 'storybook/test';
	import { Button } from './index';

	const { Story } = defineMeta({
		title: 'Components/Buttons/Button',
		component: Button,
		tags: ['autodocs'],
		args: { type: 'FILLED', variant: 'PRIMARY', onClick: fn() },
		argTypes: {
			type: { control: 'inline-radio', options: ['FILLED', 'OUTLINED'] },
			variant: { control: 'inline-radio', options: ['PRIMARY', 'TEXT', 'DELETE'] }
		}
	});
</script>

<Story name="Playground">
	{#snippet template(args)}
		<Button {...args}>Button</Button>
	{/snippet}
</Story>
```

## Bad

```svelte
<!-- static matrix only, no component/args, custom centering decorator, `as any` cast,
     app feature components imported into a $lib decorator -->
<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import CenterComponentDecorator from '$lib/storybook/decorators/center-component-decorator.svelte';

	const { Story } = defineMeta({
		title: 'Buttons/Button',
		decorators: [() => CenterComponentDecorator as any]
	});
</script>
```
