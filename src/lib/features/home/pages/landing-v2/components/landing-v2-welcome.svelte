<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Full display name; only the first name is shown. */
		name: string | null | undefined;
		/** Rendered under the greeting (e.g. quick actions). */
		children?: Snippet;
	}

	let { name, children }: Props = $props();

	/** Delay between consecutive letters of the greeting. */
	const LETTER_STAGGER_MS = 35;

	// DEMO ONLY: hard-coded English copy until the layout is settled; move to paraglide afterwards.
	const firstName = $derived(name?.trim().split(/\s+/)[0] ?? '');
	const lead = $derived(firstName ? 'Welcome back,' : 'Welcome back');
	/** Letters grouped per word, so a word never breaks mid-letter on narrow screens. */
	const leadWords = $derived(
		lead.split(' ').reduce<{ letters: string[]; start: number }[]>((words, word) => {
			const previous = words.at(-1);
			const start = previous ? previous.start + previous.letters.length : 0;

			return [...words, { letters: [...word], start }];
		}, [])
	);
	const leadLetterCount = $derived(lead.replaceAll(' ', '').length);

	const today = new Intl.DateTimeFormat('en', {
		weekday: 'long',
		day: 'numeric',
		month: 'long'
	}).format(new Date());
</script>

<header
	class="relative isolate flex min-h-[22rem] flex-col items-center justify-center gap-10 overflow-hidden rounded-card bg-linear-to-b from-accent-soft/60 via-surface to-surface px-4 py-16 text-center sm:min-h-[28rem] sm:py-24 lg:min-h-[32rem]"
>
	<!-- Soft glow behind the greeting -->
	<div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
		<div
			class="absolute top-1/4 left-1/2 h-64 w-[min(720px,90%)] -translate-x-1/2 rounded-full bg-highlight/40 blur-3xl"
		></div>
		<div
			class="absolute top-1/3 left-[60%] h-48 w-[min(420px,60%)] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl"
		></div>
	</div>

	<div class="flex flex-col items-center gap-3">
		<p class="welcome-fade text-sm font-medium tracking-wide text-ink-muted" style:--delay="0ms">
			{today}
		</p>
		<h1
			class="text-4xl leading-tight font-semibold tracking-tight text-balance text-ink sm:text-5xl lg:text-6xl"
			aria-label={firstName ? `${lead} ${firstName}` : lead}
		>
			<span class="flex flex-wrap justify-center gap-x-[0.25em]" aria-hidden="true">
				{#each leadWords as word, wordIndex (wordIndex)}<span class="inline-block whitespace-nowrap"
						>{#each word.letters as letter, index (index)}<span
								class="welcome-letter inline-block"
								style:--delay="{120 + (word.start + index) * LETTER_STAGGER_MS}ms">{letter}</span
							>{/each}</span
					>{/each}{#if firstName}<span
						class="welcome-name inline-block whitespace-nowrap"
						style:--delay="{120 + leadLetterCount * LETTER_STAGGER_MS + 80}ms">{firstName}</span
					>{/if}
			</span>
		</h1>
	</div>

	{#if children}
		<div
			class="welcome-fade w-full"
			style:--delay="{120 + leadLetterCount * LETTER_STAGGER_MS + 400}ms"
		>
			{@render children()}
		</div>
	{/if}
</header>

<style>
	.welcome-letter {
		opacity: 0;
		transform: translateY(0.45em);
		filter: blur(6px);
		animation: welcome-letter-in 600ms cubic-bezier(0.2, 0.7, 0.2, 1) var(--delay) forwards;
	}

	.welcome-name {
		opacity: 0;
		transform: translateY(0.3em) scale(0.96);
		background-image: linear-gradient(
			100deg,
			var(--color-ink) 0%,
			var(--color-ink) 35%,
			var(--color-accent) 50%,
			var(--color-ink) 65%,
			var(--color-ink) 100%
		);
		background-size: 250% 100%;
		background-position: 100% 0;
		background-clip: text;
		-webkit-background-clip: text;
		color: transparent;
		animation:
			welcome-name-in 700ms cubic-bezier(0.2, 0.7, 0.2, 1) var(--delay) forwards,
			welcome-name-shimmer 2200ms ease-in-out calc(var(--delay) + 300ms) forwards;
	}

	.welcome-fade {
		opacity: 0;
		transform: translateY(6px);
		animation: welcome-fade-in 600ms ease-out var(--delay) forwards;
	}

	@keyframes welcome-letter-in {
		to {
			opacity: 1;
			transform: translateY(0);
			filter: blur(0);
		}
	}

	@keyframes welcome-name-in {
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	@keyframes welcome-name-shimmer {
		from {
			background-position: 100% 0;
		}
		to {
			background-position: 0% 0;
		}
	}

	@keyframes welcome-fade-in {
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.welcome-letter,
		.welcome-name,
		.welcome-fade {
			animation: none;
			opacity: 1;
			transform: none;
			filter: none;
		}

		.welcome-name {
			color: var(--color-ink);
			background-image: none;
		}
	}
</style>
