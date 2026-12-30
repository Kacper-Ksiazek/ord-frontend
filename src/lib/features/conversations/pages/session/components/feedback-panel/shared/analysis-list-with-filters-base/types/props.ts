import type { Snippet } from 'svelte';
import type {
	FilterableItem,
	CategoryFilterBase,
	CategoryOption,
	FilterBase
} from './utility-types';

export interface AnalysisListWithFiltersBaseProps<
	TData,
	TCategory extends CategoryFilterBase = CategoryFilterBase,
	TSubcategory extends string | null = string | null,
	TFilters extends FilterBase<TCategory, TSubcategory> = FilterBase<TCategory, TSubcategory>
> {
	items: FilterableItem<TData, TCategory, TSubcategory>[];
	categories: CategoryOption<TCategory, TSubcategory>[];
	filters: TFilters;

	/** What "Clear" goes back to. */
	defaultFilters: TFilters;
	customFilters?: Snippet;
	evaluateCustomFilters?: (
		item: FilterableItem<TData, TCategory, TSubcategory>,
		filters: TFilters
	) => boolean;

	listItem: Snippet<
		[
			{
				item: FilterableItem<TData, TCategory, TSubcategory>;
				defaultExpandState: boolean;
			}
		]
	>;

	itemKey?: (item: FilterableItem<TData, TCategory, TSubcategory>) => string;

	/** Shown when there is nothing to list and no filter to blame. */
	emptyTitle: string;
	emptyDescription: string;
}
