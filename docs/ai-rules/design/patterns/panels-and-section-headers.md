# Panels, section headers, and data rows

Every block of content inside a page is a **panel** with a **section header**. This is the pattern
that makes the home screen (landing v2) read as one system, and every other screen should use it
too. Language and tokens: [`visual-language.md`](../foundation/visual-language.md).

**Exception:** screens where the learner answers something (games, the practice round) and the conversation side
panel (Practice, Review, Tips) have no panels.
Text sits straight on the page and spacing does the grouping. See [`games.md`](../features/games.md) and
[`conversation-coach-surfaces.md`](../features/conversation-coach-surfaces.md).

## Panel

Use `Panel` from `$lib/components/layout` (`<Panel gap="sm" padding="lg" contrast as="div">`); it
renders the shell below as a `section` by default. Never hand-roll the classes.

- Shell: `flex flex-col gap-4 rounded-card border border-line bg-surface p-5` (`sm:p-6` on wide
  panels). Use `gap-3` for list panels.
- No shadow, no colored background, no nested panel inside a panel. Inside a panel, group with
  `divide-y divide-line-subtle` or a `border-t border-line-subtle pt-3` footer.
- Panels sit in a `flex flex-col gap-4` stack or a `grid gap-4`. Separate the page's major blocks
  with `gap-8`.
- Several related metrics share **one** panel split by dividers
  (`grid divide-y divide-line-subtle md:grid-cols-2 md:divide-x md:divide-y-0`), not one card each.
- A contrast (dark) panel adds a local `dark` class to the panel itself:
  `dark rounded-card border border-line bg-canvas p-5 text-ink` (the border keeps it visible when the app is already in dark mode). Use at most one per screen.

## Section header

Use `SectionHeader` from `$lib/components/layout` (`icon`, `title`, `subtitle`, `level="h2|h3"`,
`titleId`, `action` snippet). It renders the shape below.

One shape everywhere: icon + title (+ subtitle) on the left, optional single action on the right.

- Icon: lucide, `size-5 shrink-0 text-ink-muted`, `aria-hidden`, `mt-0.5` when a subtitle follows.
- Title: `heading-6` (`<h2>` for page sections, `<h3>` inside a section).
- Subtitle: `text-sm text-ink-muted tabular-nums` — a count or status, not a sentence of help text.
- Action: one primary `Button` at most; extra status goes in a pill.
- Sub-group labels inside a panel: `text-xs font-medium tracking-wide text-ink-muted uppercase`.

## Data rows and small data

- List row: `flex items-center gap-x-4 py-3`; primary text `font-semibold text-ink truncate`,
  secondary `text-sm text-ink-muted truncate`, trailing meta right-aligned `caption tabular-nums`.
- Metadata joins with `·`, e.g. `67% correct · 3 days ago`.
- Progress bar: use `ProgressBar` from `$lib/components/data-display`. Track `h-1.5`–`h-2 rounded-full bg-accent-soft`, fill `bg-ink` (or `bg-score-*`
  when it means quality). Always `role="progressbar"` with `aria-value*`.
- Status pills: use `Pill` from `$lib/components/data-display` (`tone="neutral|highlight|score-*"`,
  optional `icon`). It renders `rounded-full px-2 py-0.5 text-xs font-medium`. Use `bg-highlight text-ink` for
  "now / due", `bg-accent-soft text-ink-muted` for neutral, and `score-*-soft` for quality.
- "Coming soon" / not-yet features: a dashed `border-line` pill plus a `Pill` reading "Coming soon". Never a
  disabled solid button.

## Good

```svelte
<Panel gap="sm">
	<SectionHeader
		icon={Clock}
		level="h3"
		title={m['…review_title']()}
		subtitle={m['…review_due']({ count })}
	>
		{#snippet action()}
			<Button variant="PRIMARY" onClick={startReview}>{m['…review_start']()}</Button>
		{/snippet}
	</SectionHeader>

	<ul class="flex flex-col divide-y divide-line-subtle">
		{#each words as word (word.id)}
			<li class="flex items-center gap-x-4 py-3">…</li>
		{/each}
	</ul>
</Panel>
```

## Bad

```svelte
<div class="rounded-xl bg-surface p-6 shadow-soft">
	<div class="mb-4 flex size-12 items-center justify-center rounded-lg bg-accent-soft">
		<Clock class="size-6" />
	</div>
	<h2 class="text-2xl font-bold">Review</h2>
	<p class="text-ink-body">Here you can see all the words that are due for review today.</p>
	<div class="rounded-xl border border-line p-4">…</div>
</div>
<!-- boxed icon tile, bold oversized title, help-text subtitle, shadow, nested card -->
```
