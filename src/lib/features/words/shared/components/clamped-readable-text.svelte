<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';
	import { elementExceedsClampedHeight } from '$lib/utils/text/element-exceeds-clamped-height';
	import { E2E_TEST_IDS } from '$words/testing/test-ids';

	interface Props {
		text: string;
		/** When set, clamps to this many lines until expanded. */
		lineClamp?: number;
		class?: string;
	}

	let { text, lineClamp = 2, class: className }: Props = $props();

	let expanded = $state(false);
	let textEl: HTMLElement | undefined = $state();
	let isOverflowing = $state(false);

	const clampingEnabled = $derived(lineClamp != null && lineClamp > 0);
	const isCollapsed = $derived(clampingEnabled && !expanded);
	const showToggle = $derived(clampingEnabled && (isOverflowing || expanded));

	$effect.pre(() => {
		if (text.length >= 0) {
			expanded = false;
		}
	});

	$effect(() => {
		const el = textEl;
		const collapsed = isCollapsed;
		const translation = text;

		const clampLines = lineClamp ?? 2;

		if (!el || !clampingEnabled) {
			isOverflowing = false;

			return;
		}

		function measure() {
			if (!collapsed || !el) {
				return;
			}

			isOverflowing = elementExceedsClampedHeight(el, clampLines);
		}

		measure();
		globalThis.requestAnimationFrame(() => {
			measure();
		});

		const resizeObserver = new globalThis.ResizeObserver(() => {
			void translation;
			measure();
		});
		resizeObserver.observe(el);

		return () => {
			resizeObserver.disconnect();
		};
	});
</script>

<div class={cn('min-w-0', className)}>
	<p
		bind:this={textEl}
		class={cn(
			'text-sm leading-snug text-ink-muted',
			isCollapsed && lineClamp === 1 && 'line-clamp-1',
			isCollapsed && lineClamp === 2 && 'line-clamp-2'
		)}
		title={isCollapsed ? text : undefined}
	>
		{text}
	</p>
	{#if showToggle}
		<button
			type="button"
			data-testid={E2E_TEST_IDS.inbox.clampedTranslationToggle}
			class="mt-0.5 text-left text-xs font-medium text-ink underline-offset-2 hover:underline"
			onclick={(event) => {
				event.stopPropagation();
				expanded = !expanded;
			}}
		>
			{expanded
				? m['features.words.word-display.show_less']()
				: m['features.words.word-display.show_more']()}
		</button>
	{/if}
</div>
