import type { RegisterableHotkey } from '@tanstack/svelte-hotkeys';
import type { Snippet } from 'svelte';
import type { ButtonType, ButtonVariant } from '$lib/styles/control-appearance';

export type { ButtonType, ButtonVariant };

export interface ButtonProps {
	type?: ButtonType;
	variant?: ButtonVariant;
	disabled?: boolean;
	class?: string;
	onClick?: (event: MouseEvent) => void;
	/** Native `aria-label` for icon-only or abbreviated buttons */
	ariaLabel?: string;
	title?: string;
	/** Toggle button state (`aria-pressed`); omit for plain actions. Ignored when `href` is set. */
	pressed?: boolean;
	/** When set, renders an `<a>` with identical styling instead of a `<button>` */
	href?: string;
	/** Link only: `target` attribute (e.g. `_blank`) */
	target?: string;
	/** Link only: `rel` attribute; defaults to `noopener noreferrer` for `_blank` */
	rel?: string;
	/** When set, registers a document-level shortcut and shows it after the label */
	hotkey?: RegisterableHotkey;
	/** Stable selector for E2E tests (`data-testid`) */
	dataTestId?: string;
	children: Snippet;
}
