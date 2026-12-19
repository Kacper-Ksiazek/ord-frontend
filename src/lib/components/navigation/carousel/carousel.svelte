<script lang="ts" generics="T">
	import { ChevronLeft, ChevronRight } from 'lucide-svelte';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { cn } from '$lib/utils/cn';
	import type { CarouselProps } from './carousel.types';

	let {
		items,
		getKey,
		slide,
		ariaLabel,
		previousLabel,
		nextLabel,
		header,
		controls = 'arrows',
		pageLabel = (page, total) => `${page} / ${total}`,
		class: className,
		dataTestId
	}: CarouselProps<T> = $props();

	/** Absorbs sub-pixel and snap-padding offsets so the edge buttons disable reliably. */
	const SCROLL_EDGE_TOLERANCE_PX = 8;

	let trackEl = $state<HTMLDivElement | null>(null);
	let canScrollPrevious = $state(false);
	let canScrollNext = $state(false);

	let pageCount = $state(1);
	let activePage = $state(0);

	const showControls = $derived(canScrollPrevious || canScrollNext);
	const showArrows = $derived(controls === 'arrows' && showControls);
	const showIndicators = $derived(controls === 'indicators' && pageCount > 1);
	const pageSlots = $derived(Array.from({ length: pageCount }, (_, index) => index));

	function syncScrollState() {
		if (!trackEl) {
			return;
		}

		const maxScroll = trackEl.scrollWidth - trackEl.clientWidth;

		canScrollPrevious = trackEl.scrollLeft > SCROLL_EDGE_TOLERANCE_PX;
		canScrollNext = trackEl.scrollLeft < maxScroll - SCROLL_EDGE_TOLERANCE_PX;

		const pageWidth = Math.max(trackEl.clientWidth, 1);

		pageCount = Math.max(1, Math.ceil((maxScroll - SCROLL_EDGE_TOLERANCE_PX) / pageWidth) + 1);
		activePage = canScrollNext
			? Math.min(pageCount - 1, Math.round(trackEl.scrollLeft / pageWidth))
			: pageCount - 1;
	}

	function scrollBehavior(): 'auto' | 'smooth' {
		return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
	}

	function scrollToPage(page: number) {
		trackEl?.scrollTo({ left: page * trackEl.clientWidth, behavior: scrollBehavior() });
	}

	function scrollByPage(direction: -1 | 1) {
		trackEl?.scrollBy({ left: direction * trackEl.clientWidth, behavior: scrollBehavior() });
	}

	$effect(() => {
		if (!trackEl) {
			return;
		}

		void items.length;
		syncScrollState();

		const observer = new window.ResizeObserver(syncScrollState);

		observer.observe(trackEl);

		return () => observer.disconnect();
	});
</script>

<section
	class={cn('flex min-w-0 flex-col gap-3', className)}
	aria-roledescription="carousel"
	aria-label={ariaLabel}
	data-testid={dataTestId}
>
	{#if header || showArrows}
		<div class="flex items-end justify-between gap-3">
			<div class="min-w-0 flex-1">
				{@render header?.()}
			</div>
			{#if showArrows}
				<div class="flex shrink-0 items-center gap-1">
					<IconButton
						icon={ChevronLeft}
						ariaLabel={previousLabel}
						tooltip={previousLabel}
						type="OUTLINED"
						variant="TEXT"
						disabled={!canScrollPrevious}
						class="size-9"
						onClick={() => scrollByPage(-1)}
					/>
					<IconButton
						icon={ChevronRight}
						ariaLabel={nextLabel}
						tooltip={nextLabel}
						type="OUTLINED"
						variant="TEXT"
						disabled={!canScrollNext}
						class="size-9"
						onClick={() => scrollByPage(1)}
					/>
				</div>
			{/if}
		</div>
	{/if}

	<div
		bind:this={trackEl}
		class="-mx-1 flex snap-x snap-mandatory scroll-px-1 gap-4 overflow-x-auto scroll-smooth px-1 motion-reduce:scroll-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
		onscroll={syncScrollState}
	>
		{#each items as item, index (getKey(item, index))}
			<div
				class="flex shrink-0 basis-full snap-start sm:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)]"
				role="group"
				aria-roledescription="slide"
				aria-label={`${index + 1} / ${items.length}`}
			>
				<div class="flex w-full min-w-0">
					{@render slide(item, index)}
				</div>
			</div>
		{/each}
	</div>

	{#if showIndicators}
		<div class="flex items-center justify-center gap-1.5">
			{#each pageSlots as page (page)}
				<button
					type="button"
					class="group flex h-4 items-center"
					aria-label={pageLabel(page + 1, pageCount)}
					aria-current={page === activePage ? 'true' : undefined}
					onclick={() => scrollToPage(page)}
				>
					<span
						class={cn(
							'block h-1 rounded-full transition-all duration-300',
							page === activePage ? 'w-8 bg-ink' : 'w-4 bg-line group-hover:bg-ink-muted'
						)}
					></span>
				</button>
			{/each}
		</div>
	{/if}
</section>
