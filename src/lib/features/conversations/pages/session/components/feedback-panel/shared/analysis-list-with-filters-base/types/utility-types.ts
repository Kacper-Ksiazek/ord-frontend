export interface FilterableItem<
	TData,
	TCategory extends CategoryFilterBase = CategoryFilterBase,
	TSubcategory extends string | null = string | null
> {
	data: TData;
	category: TCategory;
	subcategory: TSubcategory;
	searchableText: string;
}

export type CategoryFilterBase = 'ALL' | string;

export interface FilterOption<TId extends string | null = string | null> {
	id: TId;
	title: string;
	count: number;
}

export interface CategoryOption<
	TCategory extends CategoryFilterBase = CategoryFilterBase,
	TSubcategory extends string | null = string | null
> extends FilterOption<TCategory> {
	subcategories?: FilterOption<TSubcategory>[];
}

export interface FilterBase<
	TCategory extends CategoryFilterBase = CategoryFilterBase,
	TSubcategory extends string | null = string | null
> {
	category: TCategory;
	subcategory: TSubcategory;
	searchQuery: string;
	/** Whether items start expanded or collapsed. Defaults to false (collapsed) when undefined. */
	defaultExpandState?: boolean;
}
