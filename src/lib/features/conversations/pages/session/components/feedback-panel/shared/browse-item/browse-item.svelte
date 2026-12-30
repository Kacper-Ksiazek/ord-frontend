<!--
@component
One row of the Review and Tips lists: text straight on the panel, no box. The heading is the button
that shows the details, so the details themselves can be selected and copied.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ChevronDown } from 'lucide-svelte';
	import { slide } from 'svelte/transition';
	import { prefersReducedMotion } from 'svelte/motion';
	import { cn } from '$lib/utils/cn';

	interface Props {
		/** Short facts under the heading, e.g. "Mistake", "Grammar". */
		meta: string[];
		/** Set by "Expand all"; a change overrides what was opened by hand. */
		defaultExpandState: boolean;
		/** Only phrasing content: it is rendered inside a button. */
		heading: Snippet;
		details: Snippet;
	}

	const { meta, defaultExpandState, heading, details }: Props = $props();

	const detailsId = $props.id();

	let isExpanded = $derived(defaultExpandState);
	let element = $state<HTMLElement>();
	let isOpenedByHand = false;

	function toggle() {
		isExpanded = !isExpanded;
		isOpenedByHand = isExpanded;
	}

	function revealDetails() {
		if (!isOpenedByHand) return;

		isOpenedByHand = false;
		element?.scrollIntoView({
			behavior: prefersReducedMotion.current ? 'instant' : 'smooth',
			block: 'nearest'
		});
	}
</script>

<li bind:this={element}>
	<button
		type="button"
		class="group/item flex w-full items-start gap-4 rounded-control py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
		aria-expanded={isExpanded}
		aria-controls={isExpanded ? detailsId : undefined}
		onclick={toggle}
	>
		<span class="flex min-w-0 flex-1 flex-col gap-1">
			<span class="text-base leading-relaxed text-ink [overflow-wrap:anywhere]">
				{@render heading()}
			</span>
			<span class="text-xs text-ink-muted">{meta.join(' · ')}</span>
		</span>

		<ChevronDown
			class={cn(
				'mt-1.5 size-4 shrink-0 text-ink-subtle transition-[rotate,color] duration-150 group-hover/item:text-ink',
				isExpanded && 'rotate-180'
			)}
			aria-hidden="true"
		/>
	</button>

	{#if isExpanded}
		<div
			id={detailsId}
			transition:slide={{ duration: prefersReducedMotion.current ? 0 : 150 }}
			onintroend={revealDetails}
		>
			<div
				class="flex max-w-prose flex-col gap-3 pr-8 pb-5 text-sm leading-relaxed text-ink-muted [overflow-wrap:anywhere]"
			>
				{@render details()}
			</div>
		</div>
	{/if}
</li>
