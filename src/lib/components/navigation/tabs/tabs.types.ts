export interface Tab<T extends string | number = string | number> {
	id: T;
	label: string;
	count?: number;
	disabled?: boolean;
	icon?: LucideIcon;
}

export type TabsSupportedTailwindColor = Extract<
	TailwindColor,
	'red' | 'blue' | 'green' | 'purple' | 'yellow' | 'orange' | 'gray' | 'primary'
>;

export type TabsVariant = 'underline' | 'outlined' | 'plain';

export interface TabsProps {
	tabs: Tab[];
	activeTab?: string | number;
	/** @deprecated Ignored: tabs use the semantic ink/line tokens. Kept so existing call sites compile. */
	activeColor?: TabsSupportedTailwindColor;
	variant?: TabsVariant;
	class?: string;
	/**
	 * Opt-in ARIA tabpanel linkage: each tab gets `id` = `getTabId(idPrefix, tab.id)` and
	 * `aria-controls` (selected tab only, since inactive panels are not rendered) = `getTabPanelId(idPrefix, tab.id)`. The consumer renders the active panel with
	 * `role="tabpanel"`, `id={getTabPanelId(...)}` and `aria-labelledby={getTabId(...)}`.
	 */
	idPrefix?: string;
	/** Accessible name of the tablist (use when the tabs are not labelled by nearby visible text) */
	ariaLabel?: string;
	/** Stable selector for E2E tests — applied to the tablist container */
	dataTestId?: string;
	/** On narrow viewports, show icons only (labels stay in `aria-label` on each tab). */
	iconsOnlyOnNarrow?: boolean;
}
