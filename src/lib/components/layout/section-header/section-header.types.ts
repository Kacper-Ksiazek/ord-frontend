import type { Snippet } from 'svelte';

export type SectionHeaderLevel = 'h2' | 'h3';

export interface SectionHeaderProps {
	/** Lucide icon component, rendered `size-5` and muted */
	icon: LucideIcon;
	title: string;
	/** A count or status, not a sentence of help text */
	subtitle?: string;
	/** `h2` for page sections, `h3` inside a section */
	level?: SectionHeaderLevel;
	/** Id of the heading element, for `aria-labelledby` on the surrounding section */
	titleId?: string;
	/** One action at most (a `Button` or a `Pill`) on the right */
	action?: Snippet;
	class?: string;
}
