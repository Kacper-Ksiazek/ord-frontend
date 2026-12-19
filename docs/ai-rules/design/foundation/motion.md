# Motion: one moment per screen, always skippable

Motion in ORD marks an arrival or a change of state. It never decorates. Budget: **at most one
entrance moment per screen**, plus state transitions such as hover, open/close, and progress.
Everything respects `prefers-reduced-motion`. The global rule in `src/app.css` handles CSS
transitions; script-driven motion must check it itself.

- **Hover / focus / open:** `transition-colors` or `transition-[…]` with a duration of 150–200ms.
  Never `transition-all`.
- **Entrance on scroll:** the `scrollReveal` attachment from `$lib/attachments`, built on `motion`
  (ships with PR #91). Use it once per screen, on the block whose _data_ is the point (e.g. the
  mastery bar growing in). Mark items with `[data-reveal]` and meters with `[data-reveal-bar]`.
- **Hero entrance** (letter-by-letter greeting): home only. App screens people return to daily
  open instantly.
- **Easing:** ease-out curves (`cubic-bezier(0.22, 1, 0.36, 1)`), 300–900ms for entrances.
  Never bounce or elastic easing.
- Animate `opacity` / `transform` (and `filter` only on short hero text). Never animate layout
  properties.

## Good

```svelte
<script lang="ts">
	import { scrollReveal } from '$lib/attachments';
</script>

<section
	class="… rounded-card border border-line bg-surface p-5"
	{@attach scrollReveal({ duration: 0.9 })}
>
	<div data-reveal-bar class="flex h-full w-full">…</div>
</section>
```

## Bad

```svelte
<!-- every panel fades in, a list staggers on every visit, layout animates, no reduced-motion path -->
<section class="animate-fade-in transition-all duration-700" style="animation-delay: 300ms">
	{#each rows as row, i (row.id)}
		<li in:fly={{ y: 40, delay: i * 120 }} class="transition-[height]">…</li>
	{/each}
</section>
```
