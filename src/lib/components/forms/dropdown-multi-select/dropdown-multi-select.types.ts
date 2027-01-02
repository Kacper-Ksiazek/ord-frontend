import type { Component, Snippet } from 'svelte';

export interface DropdownMultiSelectOption<T extends string> {
	label: string;
	value: T;
	icon?: Component<Record<string, unknown>> | LucideIcon;
}

export interface DropdownMultiSelectProps<T extends string> {
	values: T[];
	options: DropdownMultiSelectOption<T>[];
	placeholder: string;
	ariaLabel?: string;
	buttonClass?: string;
	dropdownClass?: string;
	/** Menu alignment vs trigger; use `end` for filters on the right edge of a row. */
	menuAlign?: 'start' | 'end';
	icon?: Snippet;
	optionLeading?: Snippet<[DropdownMultiSelectOption<T>]>;
	onValuesChange?: (values: T[]) => void;
	dataTestId?: string;
}
