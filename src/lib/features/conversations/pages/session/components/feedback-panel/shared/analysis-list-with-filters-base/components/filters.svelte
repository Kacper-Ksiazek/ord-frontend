<script
	lang="ts"
	generics="TCategory extends CategoryFilterBase, TSubcategory extends string | null"
>
	import * as m from '$lib/paraglide/messages.js';
	import type { Snippet } from 'svelte';
	import { SearchIcon } from 'lucide-svelte';
	import Input from '$lib/components/forms/input/input.svelte';
	import type { CategoryFilterBase, CategoryOption, FilterBase } from '../types/utility-types';
	import CategoryFilter from './category-filter.svelte';

	interface Props {
		categories: CategoryOption<TCategory, TSubcategory>[];
		filters: FilterBase<TCategory, TSubcategory>;
		areFiltersClearable: boolean;
		customFilters?: Snippet;
		clearFilters: () => void;
	}

	let {
		categories,
		filters = $bindable(),
		areFiltersClearable,
		customFilters,
		clearFilters
	}: Props = $props();

	const TEXT_BUTTON =
		'shrink-0 rounded-control py-1.5 text-sm text-ink-muted transition-colors hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent';

	const subcategories = $derived(
		categories.find((category) => category.id === filters.category)?.subcategories
	);
	let toolbar = $state<HTMLDivElement>();

	/** The "Clear" button disappears, so keyboard focus stays in its row. */
	function clear() {
		clearFilters();
		toolbar?.focus();
	}

	const isExpanded = $derived(filters.defaultExpandState ?? false);
</script>

<div class="flex shrink-0 flex-col gap-3 px-1">
	<div>
		<CategoryFilter
			options={categories}
			selected={filters.category}
			ariaLabel={m['features.conversation.session.summary.browse.categories']()}
			class="text-sm"
			onSelect={(category) => {
				filters.category = category;
				filters.subcategory = null as TSubcategory;
			}}
		/>

		{#if subcategories}
			<CategoryFilter
				options={subcategories}
				selected={filters.subcategory}
				ariaLabel={m['features.conversation.session.summary.browse.subcategories']()}
				class="text-xs"
				onSelect={(subcategory) => {
					filters.subcategory =
						filters.subcategory === subcategory ? (null as TSubcategory) : subcategory;
				}}
			/>
		{/if}
	</div>

	<div
		bind:this={toolbar}
		tabindex="-1"
		class="flex flex-wrap items-center gap-x-5 border-b border-line-subtle outline-none has-[input:focus]:border-ink"
	>
		<Input
			bind:value={filters.searchQuery}
			placeholder={m['features.conversation.session.summary.browse.search']()}
			ariaLabel={m['features.conversation.session.summary.browse.search']()}
			class="min-w-32 flex-1"
			inputClass="border-0 bg-transparent pr-0 pl-7 hover:bg-transparent focus:shadow-none focus:ring-0 focus:ring-offset-0"
			adornmentClass="-ml-2.5 size-4"
			leftAdornment={SearchIcon}
		/>

		{@render customFilters?.()}

		{#if areFiltersClearable}
			<button
				type="button"
				class={TEXT_BUTTON}
				aria-label={m['features.conversation.session.summary.browse.clear_label']()}
				onclick={clear}
			>
				{m['features.conversation.session.summary.browse.clear']()}
			</button>
		{/if}

		<button
			type="button"
			class={TEXT_BUTTON}
			onclick={() => (filters.defaultExpandState = !isExpanded)}
		>
			{isExpanded
				? m['features.conversation.session.summary.browse.collapse_all']()
				: m['features.conversation.session.summary.browse.expand_all']()}
		</button>
	</div>
</div>
