# Visual language: Quiet studio (reference: landing v2)

ORD has one visual language. Its reference implementation is the home screen from PR #91
(`src/lib/features/home/pages/landing-v2/`). When a screen looks different from it, the
screen is wrong, not the language. The language uses only the existing tokens in `src/app.css`.
Consistency comes from using fewer of them, the same way everywhere.

## Principles

1. **Monochrome base, meaningful color.** Chrome is `canvas` / `surface` / `ink` / `line`.
   Color appears only when it carries meaning:
   - `score-*` (+ `-soft`) — progress, mastery, quality, streak intensity
   - `highlight` — "today" / "due now" / XP gained (small pills only)
   - `accent` (rose) — text links and the occasional icon tint; never fills, buttons, or focus
   - `danger` — destructive actions and errors only
2. **Shapes.** `rounded-full` for everything clickable and every chip/pill/status tag,
   `rounded-card` for panels, `rounded-control` for fields, menus and menu/list rows,
   `rounded-chip` only for small non-interactive inline marks (`kbd`, skeleton bars, tiny tiles).
   Nothing else — no `rounded-md` / `-lg` / `-xl` / `-2xl` / `-3xl` / `rounded-[…]`.
3. **Borders, not shadows, separate surfaces.** Panels are `border border-line bg-surface`.
   Shadows (`shadow-raised`, `shadow-overlay`) are only for things that float: menus, popovers,
   dialogs, toasts.
4. **Semibold, tight headings; one big type moment.** Headings use the `heading-*` classes
   (weight 600–620, negative tracking). Never `font-bold` on headings. Only the home hero goes
   above `heading-3`.
5. **Dense, aligned data.** Numbers get `tabular-nums`; metadata is `caption`-sized
   `text-ink-muted`, joined with `·`; progress is a thin `rounded-full` bar.
6. **One rhythm.** `gap-8` between page blocks, `gap-4` between panels, `p-5` (`sm:p-6`) inside a
   panel, `gap-3`/`gap-4` inside it. See
   [`panels-and-section-headers.md`](../patterns/panels-and-section-headers.md).
7. **One contrast moment per screen, at most.** A dark panel is made with a local `dark` class on
   the container (tokens are `@theme inline`, so they re-scope), never with hard-coded
   `bg-black` / `text-white`.
8. **Motion is rare and purposeful.** See [`motion.md`](./motion.md).

## Where each part is specified

| Concern                       | Rule                                                                         |
| ----------------------------- | ---------------------------------------------------------------------------- |
| Tokens, radius, elevation     | [`tailwind-conventions.md`](./tailwind-conventions.md)                       |
| Panels, section headers, data | [`panels-and-section-headers.md`](../patterns/panels-and-section-headers.md) |
| Buttons and action hierarchy  | [`forms-and-actions.md`](../patterns/forms-and-actions.md)                   |
| Page shell and page header    | [`page-and-section-layout.md`](../patterns/page-and-section-layout.md)       |
| Motion                        | [`motion.md`](./motion.md)                                                   |
| Living reference              | Storybook `Foundations/*` and `Patterns/*`                                   |

## Known debt in the reference itself

The landing v2 code also contains things that must **not** be copied:

- hand-rolled `<a>` / `<button>` pill classes (with a copied `focus-visible:ring-*` string) instead
  of the shared `Button`
- magic values: `bg-black`, `text-[11px]`, `rounded-[5px]`
- the decorative blurred glow blobs behind the hero, which belong to the home hero only

## Good

```svelte
<section class="flex flex-col gap-4 rounded-card border border-line bg-surface p-5">
	<header class="flex items-start gap-2">
		<Clock class="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden="true" />
		<h3 class="heading-6">{m['…review_title']()}</h3>
	</header>
	<p class="caption tabular-nums">67% correct · 3 days ago</p>
	<span class="rounded-full bg-highlight px-2 py-0.5 text-xs font-medium text-ink">Due today</span>
</section>
```

## Bad

```svelte
<div class="rounded-xl bg-white p-4 shadow-md dark:bg-zinc-900">
	<h3 class="text-lg font-bold text-primary-600">Review</h3>
	<span class="rounded-md bg-rose-500 px-2 text-[11px] text-white">Due</span>
</div>
<!-- off-scale radius, shadow on a resting panel, bold heading, legacy primary-*, accent used as a fill, magic size -->
```
