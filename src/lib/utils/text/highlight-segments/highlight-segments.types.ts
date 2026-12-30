export interface HighlightPart<TCategory extends string | number | symbol> {
	text: string;
	highlight?: TCategory;
	/** Punctuation immediately following a highlight, rendered in the same each-branch to avoid DOM gaps. */
	trailingText?: string;
}

export interface TextCategoryPair<TCategory extends string | number | symbol> {
	text: string;
	category: TCategory;
}

export interface HighlightRange<TCategory extends string | number | symbol> {
	start: number;
	end: number;
	category: TCategory;
	text: string;
}
