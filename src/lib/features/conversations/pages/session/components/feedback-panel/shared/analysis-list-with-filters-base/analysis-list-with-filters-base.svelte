<script lang="ts" module>
	import type { CategoryFilterBase, FilterBase } from './types/utility-types';
</script>

<script
	lang="ts"
	generics="
		TData, 
		TCategory extends CategoryFilterBase, 
		TSubcategory extends string | null, 
		TFilters extends FilterBase<TCategory, TSubcategory>
	"
>
	import * as m from '$lib/paraglide/messages.js';
	import type { AnalysisListWithFiltersBaseProps } from './types/props';
	import type { FilterableItem } from './types/utility-types';
	import Filters from './components/filters.svelte';
	import { applyFilters } from './utils/apply-filters';
	import { ScrollableWrapper } from '$lib/components/utils/scrollable-wrapper';
	import { cn } from '$lib/utils/cn';

	const PAGE_SIZE = 20;

	let {
		items,
		categories,
		filters = $bindable(),
		customFilters,
		listItem,
		itemKey = (item: FilterableItem<TData, TCategory, TSubcategory>) =>
			`${item.category}-${item.subcategory ?? 'none'}-${item.searchableText}`,
		evaluateCustomFilters,
		defaultFilters,
		emptyTitle,
		emptyDescription
	}: AnalysisListWithFiltersBaseProps<TData, TCategory, TSubcategory, TFilters> = $props();

	let visibleLimit = $state(PAGE_SIZE);
	let scrollContainer: HTMLDivElement | undefined = $state(undefined);

	/** Expanding all items is a way to read the list, not a filter, so "Clear" leaves it alone. */
	const areFiltersClearable = $derived(
		JSON.stringify({ ...filters, defaultExpandState: null }) !==
			JSON.stringify({ ...defaultFilters, defaultExpandState: null })
	);

	const filteredItems = $derived(
		applyFilters({
			evaluateCustomFilters,
			items,
			filters
		})
	);

	const visibleItems = $derived(filteredItems.slice(0, visibleLimit));
	const hiddenItemCount = $derived(Math.max(0, filteredItems.length - visibleLimit));
	const filterResetKey = $derived(
		`${filters.category}-${filters.subcategory}-${filters.searchQuery}-${filters.defaultExpandState ?? false}`
	);

	const listScrollKey = $derived(`${filters.category}-${filters.subcategory ?? 'none'}`);

	let lastFilterResetKey = $state('');

	$effect(() => {
		if (filterResetKey !== lastFilterResetKey) {
			lastFilterResetKey = filterResetKey;
			visibleLimit = PAGE_SIZE;
		}
	});

	$effect(() => {
		void listScrollKey;

		if (!scrollContainer) {
			return;
		}

		scrollContainer.scrollTo({ top: 0, behavior: 'instant' });
	});

	function clearFilters() {
		Object.assign(filters, {
			...defaultFilters,
			defaultExpandState: filters.defaultExpandState
		});
	}

	function showMoreItems() {
		visibleLimit += PAGE_SIZE;
	}
</script>

<div class="flex h-full min-h-0 flex-col gap-2">
	<Filters {categories} bind:filters {areFiltersClearable} {customFilters} {clearFilters} />

	<ScrollableWrapper bind:scrollContainer wrapperClass="min-h-0 flex-1" contentClass="px-1">
		{#if filteredItems.length > 0}
			<ul class="divide-y divide-line-subtle">
				{#each visibleItems as item (itemKey(item))}
					{@render listItem({ item, defaultExpandState: filters.defaultExpandState ?? false })}
				{/each}
			</ul>

			{#if hiddenItemCount > 0}
				<div class="flex justify-center py-3">
					<button
						type="button"
						class={cn(
							'rounded-control px-3 py-1.5 text-sm text-ink-muted transition-colors hover:text-ink',
							'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent'
						)}
						onclick={showMoreItems}
					>
						{m['features.conversation.session.message_toolbar.show_next']({
							count: Math.min(hiddenItemCount, PAGE_SIZE)
						})}
					</button>
				</div>
			{/if}
		{:else}
			<div class="flex max-w-prose flex-col items-start gap-3 py-6" role="status">
				<h3 class="heading-5 text-ink">
					{areFiltersClearable
						? m['features.conversation.session.summary.browse.empty.filtered_title']()
						: emptyTitle}
				</h3>
				<p class="text-sm text-ink-muted">
					{areFiltersClearable
						? m['features.conversation.session.summary.browse.empty.filtered']()
						: emptyDescription}
				</p>
			</div>
		{/if}
	</ScrollableWrapper>
</div>
