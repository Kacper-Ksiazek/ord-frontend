import type { InputVariant } from '$lib/styles/control-appearance';

export type { InputVariant };

export interface AutoHeightTextareaProps {
	value?: string;
	placeholder?: string;
	className?: string;
	textareaClass?: string;
	formField?: boolean;
	disabled?: boolean;
	/** Outlined semantic variant when `formField` is true; invalid length forces error chrome. */
	variant?: InputVariant;
	LINE_HEIGHT?: number;
	VERTICAL_PADDING?: number;
	minRows?: number;
	maxRows?: number;
	/** When set, `isValid` reflects whether length is within this limit; over-limit values are allowed (no typing cap), invalid uses error styling. */
	maxLength?: number;
	/** Reflects whether the value length is within `maxLength` (not updated when `maxLength` is unset). */
	isValid?: boolean;
	onfocus?: (e: FocusEvent) => void;
	onblur?: (e: FocusEvent) => void;
	onkeydown?: (e: KeyboardEvent) => void;
	onInput?: (event: Event) => void;
	/** Accessible name when there is no visible `<label>` (the placeholder is not a name). */
	ariaLabel?: string;
	/** Id of the element that explains what to write (`aria-describedby`). */
	ariaDescribedBy?: string;
	/** Announces a shortcut that focuses this field (`aria-keyshortcuts`), e.g. from a `HotkeyKbd`. */
	ariaKeyShortcuts?: string;
	/** Stable selector for E2E tests (`data-testid`) */
	dataTestId?: string;
}
