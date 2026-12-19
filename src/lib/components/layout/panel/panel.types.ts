import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type PanelElement = 'section' | 'div' | 'article' | 'aside';

/** `md` = `p-5`; `lg` = `p-5 sm:p-6` for wide panels; `none` = no padding, for panels whose children own it (e.g. a divided metrics grid). */
export type PanelPadding = 'none' | 'md' | 'lg';

/** `md` = `gap-4` (default); `sm` = `gap-3` for list panels. */
export type PanelGap = 'sm' | 'md';

export interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> {
	/** Rendered element; `section` by default */
	as?: PanelElement;
	padding?: PanelPadding;
	gap?: PanelGap;
	/** Contrast (dark) panel: a local `dark` class re-scopes tokens. Use at most one per screen. */
	contrast?: boolean;
	class?: string;
	/** Stable selector for E2E tests (`data-testid`) */
	dataTestId?: string;
	children: Snippet;
}
