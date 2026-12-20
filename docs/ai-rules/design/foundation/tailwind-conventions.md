# Tailwind 4 utility-first styling

The project uses Tailwind CSS 4 via `@tailwindcss/vite` — configuration lives in CSS (`@theme`, `@custom-variant`, `@plugin`, `@source` in `src/app.css`), there is no `tailwind.config.js`. Style components with utility classes directly in markup; reserve custom CSS for global concerns in `src/app.css` and shared `@layer components` classes in `src/lib/styles/` (e.g. typography classes like `heading-1`, `body-small`). Use Quiet studio tokens (`canvas`, `surface`, `ink`, `ink-body`, `line`, `accent`, `accent-soft`, `on-ink`) for chrome — `accent` (rose) is reserved for text links (`.link`) and a single meaningful icon tint (e.g. the streak flame, the AI sparkle), never for fills, buttons, focus, or mistake/error feedback (which uses `danger` and the score tones) — they swap in `.dark`. The legacy `primary-*` / `secondary-*` ramps are gone (use `ink`, `ink-body`, `ink-muted`, `line`, `accent-soft`, `score-*`, `info`, `danger`); filled primary actions stay `ink` (black) via the shared `Button` — do not fill buttons with `accent`. Do not write `dark:` variants: every token swaps under `.dark`, and the class ratchet (`dark-variant`, scanning `.svelte` and non-test `.ts`) is at zero. If a color has no token, add a token instead of a `dark:` pair. `text-ink-subtle` meets 4.5:1 on canvas, surface and accent-soft, but stays for tertiary metadata and disabled hints only. Use the radius scale only: `rounded-full` for actions (buttons, icon buttons, action links), pills, chips, status tags (interactive or not), and progress bars; `rounded-control` (0.75rem) for fields, selects, menus, and clickable menu/list rows; `rounded-card` (1rem) for panels, cards, and dialogs; `rounded-chip` (0.5rem) only for small non-interactive inline marks: `kbd`, skeleton bars, tiny tiles. Never `rounded-md` / `-lg` / `-xl` / `-2xl` / `-3xl` / `rounded-[…]`. Resting surfaces are separated by `border-line`, not shadows: the elevation scale (`shadow-raised` for menus and popovers, `shadow-overlay` for dialogs and toasts) is only for layers that float above the page, and `shadow-soft` is legacy. Never use `shadow-sm` / `-md` / `-lg` / `-xl` or arbitrary `shadow-[…]`. The why behind these choices is in [`visual-language.md`](./visual-language.md). Keyboard focus is a neutral 2px `ink` outline offset 3px (global `:focus-visible` in `src/app.css`), and fields focus with an `ink` border; do not add per-component `focus:ring-*`. Animate only specific properties (`transition-colors`, `transition-[…]`) — there is no global `*` transition, and `prefers-reduced-motion` is honored globally.

Color as text: `score-*` fills (bars, dots, rings, icons, chips) keep the fill values, but score tones used as text use the `score-*-text` tokens (`text-score-high-text`, ...), which are AA-safe on `canvas`, `surface` and `accent-soft` in both themes (light values are darker, dark values equal the fill). Solid score chips that carry text (`ScoreBox`, score chips, rounded boxes) use the `bg-score-*-chip` fills with `text-on-score` for all five bands: in light the chip fills are the dark `score-*-text` shades and `on-score` is white (≥ 4.5:1), in dark the chip fills are the pastel dark-theme tones and `on-score` is near-black. Never put white text on a plain `bg-score-*` fill (the light fills fail AA with white for low-medium / medium / high); the theme swap is done by tokens, not `dark:`. `danger`, `info` and `accent` already pass as text; `highlight` is a fill only.

| Token (as text)         | Light: canvas / surface / accent-soft | Dark: canvas / surface / accent-soft |
| ----------------------- | ------------------------------------- | ------------------------------------ |
| `score-low-text`        | 4.82 / 5.03 / 4.62                    | 7.17 / 6.42 / 5.30                   |
| `score-low-medium-text` | 4.89 / 5.10 / 4.68                    | 8.63 / 7.72 / 6.37                   |
| `score-medium-text`     | 4.94 / 5.15 / 4.73                    | 10.96 / 9.81 / 8.09                  |
| `score-high-text`       | 4.87 / 5.08 / 4.66                    | 9.88 / 8.84 / 7.29                   |
| `score-perfect-text`    | 5.05 / 5.27 / 4.83                    | 8.74 / 7.82 / 6.45                   |
| `danger`                | 5.46 / 5.70 / 5.23                    | 7.91 / 7.08 / 5.84                   |
| `info`                  | 6.59 / 6.88 / 6.31                    | 10.19 / 9.12 / 7.52                  |
| `accent`                | 5.44 / 5.68 / 5.21                    | 8.47 / 7.59 / 6.26                   |
| `ink-subtle`            | 4.74 / 4.95 / 4.54                    | 6.33 / 5.67 / 4.67                   |

| Score chip (text on fill) | Light: `on-score` (white) on chip | Dark: `on-score` (#111) on chip |
| ------------------------- | --------------------------------- | ------------------------------- |
| `score-low-chip`          | 5.03                              | 6.97                            |
| `score-low-medium-chip`   | 5.10                              | 8.38                            |
| `score-medium-chip`       | 5.15                              | 10.65                           |
| `score-high-chip`         | 5.08                              | 9.60                            |
| `score-perfect-chip`      | 5.27                              | 8.49                            |

## Good

```svelte
<div class="app-bg-col flex items-center gap-2 rounded-control border border-line p-2.5">
	<h2 class="heading-3">Session summary</h2>
	<span class="text-ink-muted">Active</span>
</div>
```

## Bad

```svelte
<div class="stats-card">
	<h2 class="stats-card__title">Session summary</h2>
</div>

<style>
	/* don't write per-component CSS for things utilities cover */
	.stats-card {
		display: flex;
		align-items: center;
		gap: 8px;
		border: 1px solid #d1d5db; /* hardcoded color instead of theme palette */
		border-radius: 8px;
		padding: 10px;
	}
</style>
```
