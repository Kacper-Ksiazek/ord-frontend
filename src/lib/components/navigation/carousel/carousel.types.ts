import type { Snippet } from 'svelte';

export interface CarouselProps<T> {
	items: T[];
	/** Stable key per item for the keyed each block. */
	getKey: (item: T, index: number) => string;
	/** Renders one slide. */
	slide: Snippet<[T, number]>;
	/** Accessible name of the carousel region. */
	ariaLabel: string;
	previousLabel: string;
	nextLabel: string;
	/** Optional content shown on the left of the prev/next controls (e.g. a section heading). */
	header?: Snippet;
	/**
	 * `arrows` (default): prev/next buttons next to the header.
	 * `indicators`: one bar per page under the slides; click a bar to jump to that page.
	 */
	controls?: 'arrows' | 'indicators';
	/** Accessible label for a page indicator, e.g. `(page, total) => \`Page ${page} of ${total}\``. */
	pageLabel?: (page: number, total: number) => string;
	class?: string;
	dataTestId?: string;
}
