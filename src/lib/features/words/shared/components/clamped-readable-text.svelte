<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		text: string;
		/** When set, clamps to this many lines until expanded. */
		lineClamp?: number;
		class?: string;
	}

	let { text, lineClamp = 2, class: className }: Props = $props();

	let expanded = $state(false);

	/** Heuristic: two lines of UI copy rarely exceed ~60 chars without clipping. */
	const canClamp = $derived(lineClamp != null && text.length > 60);
	const isCollapsed = $derived(canClamp && !expanded);
</script>

<div class={cn('min-w-0', className)}>
	<p
		class={cn(
			'text-sm leading-snug text-ink-muted',
			isCollapsed && lineClamp === 1 && 'line-clamp-1',
			isCollapsed && lineClamp === 2 && 'line-clamp-2'
		)}
		title={isCollapsed ? text : undefined}
	>
		{text}
	</p>
	{#if canClamp}
		<button
			type="button"
			class="mt-0.5 text-left text-xs font-medium text-ink underline-offset-2 hover:underline"
			onclick={() => {
				expanded = !expanded;
			}}
		>
			{expanded
				? m['features.words.word-display.show_less']()
				: m['features.words.word-display.show_more']()}
		</button>
	{/if}
</div>
