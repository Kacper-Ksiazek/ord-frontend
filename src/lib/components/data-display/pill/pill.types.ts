import type { Snippet } from 'svelte';

export type PillTone =
	| 'neutral'
	| 'highlight'
	| 'score-low'
	| 'score-low-medium'
	| 'score-medium'
	| 'score-high'
	| 'score-perfect';

export interface PillProps {
	tone?: PillTone;
	/** Optional lucide icon shown before the label */
	icon?: LucideIcon;
	class?: string;
	children: Snippet;
}
