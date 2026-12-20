# Page and section layout

New screens reuse the same **page shell** so spacing, hierarchy, and dark mode stay consistent
with the home screen (the reference for [`visual-language.md`](../foundation/visual-language.md)).
Build on shared layout primitives in `$lib/components` (Storybook: `Components/Layout/*`,
`Components/Navigation/Breadcrumb`).

## Page shell

- **`PageContentContainer`** sets outer padding and max width (`narrow` 1200px default, `wide` for
  dashboards and grids).
- **`ContentCard`** is the page's content column (layout wrapper, no chrome of its own). Content
  inside it is a stack of panels: `flex flex-col gap-8` between major blocks, `gap-4` between
  panels. See [`panels-and-section-headers.md`](./panels-and-section-headers.md).
- **`Breadcrumb`** handles wayfinding on screens below a section (home → section → item). Leave it
  out on top-level sections and on home.

## Page header (every screen except home)

Compact and left-aligned, then the content starts. People open these screens every day, so there
is no hero and no entrance animation.

- Use **`PageHeader`** (`$lib/components/layout`, Storybook `Components/Layout/Page Header`): a
  `heading-3` title (`h1`; `headingLevel={2}` only when another h1 exists) with an optional
  one-line `text-sm text-ink-muted tabular-nums` subtitle that states a count or status, not a
  description.
- Pass an identifying `icon` (Lucide) on every app page: a small `size-12 rounded-control
bg-accent-soft` tile that helps tell pages apart. It shows from `sm` up and is hidden on phones to
  save space. Not on home, login, or the session HUD.
- Actions go in the `actions` snippet on the right of the title row: at most one primary button.
  View switches use the shared `Tabs`.
- Toolbars (search, filters) go directly under the header in one `flex flex-wrap gap-2` row, with
  `border-b border-line-subtle pb-4` only when a long list follows.

Visual target: Storybook `Patterns/Reference page` (fullscreen) composes header, metrics strip, list
panel with side column and one contrast panel with the rhythm above; the other `Patterns/*` stories
show each piece (`src/lib/components/patterns/`). New and migrated screens should look like it.

## Home is the exception

Only home gets the centered hero (date line, large greeting, quick-action pills, entrance
motion). Do not reproduce it on other screens.

Full-page failures (failed TanStack Query on first load) use **`StatusPanel`** instead of an empty
card — see [`loading-empty-error-states.md`](./states/loading-empty-error-states.md).

## Two-pane session layouts

Conversation **session** and similar “workspace” screens use a main column plus optional side panel
without nesting extra `ContentCard` shells per column unless the design already does. Coach /
summary content stays **session-level**; live per-item detail stays in the primary column — see
[`conversation-coach-surfaces.md`](../features/conversation-coach-surfaces.md).

## Good

```svelte
<PageContentContainer>
	<ContentCard data-testid={E2E_TEST_IDS.conversations.page}>
		<Breadcrumb class="mb-6" crumbs={[/* home, section */]} />
		<PageHeader icon={MessageSquare} title={m['…page_title']()}>
			{#snippet actions()}
				<Button variant="PRIMARY" onClick={create}>{m['…new']()}</Button>
			{/snippet}
		</PageHeader>
		<!-- filters + body -->
	</ContentCard>
</PageContentContainer>
```

## Bad

```svelte
<div class="mx-auto max-w-5xl p-4">
	<div class="rounded-lg border border-gray-200 bg-white p-6 dark:border-zinc-700">
		<h1 class="text-xl">Conversations</h1>
	</div>
</div>
<!-- ad-hoc grays, no shared shell, English hard-coded title -->

<div class="flex items-center gap-4">
	<div class="flex size-14 items-center justify-center rounded-xl bg-accent-soft">
		<MessageSquare />
	</div>
	<h1 class="text-2xl font-bold">Conversations</h1>
</div>
<!-- hand-rolled header: off-scale tile size and radius, tile on phones, bold title instead of heading-3; use PageHeader -->
```
