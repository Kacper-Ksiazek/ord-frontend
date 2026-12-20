import type { Snippet } from 'svelte';

export type PageHeaderLevel = 1 | 2;

export interface PageHeaderProps {
	title: string;
	/** A count or status line under the title, not a sentence of help text */
	subtitle?: string;
	/** Identifying Lucide icon; the tile is shown from `sm` up and hidden on phones to save space */
	icon?: LucideIcon;
	/** Right side of the title row: view switches, one primary action */
	actions?: Snippet;
	/** `1` when the header is the page's main heading */
	headingLevel?: PageHeaderLevel;
	/** `data-testid` of the heading element (e2e) */
	headingTestId?: string;
	class?: string;
}
