import { cn } from '$lib/utils/cn';

export type ButtonType = 'FILLED' | 'OUTLINED';
export type ButtonVariant = 'PRIMARY' | 'TEXT' | 'DELETE';

function buttonFocusRing(): string {
	return 'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink';
}

/** Pill shape shared by Button and IconButton: `h-10`, fully rounded, 1px border. */
export const buttonShapeClasses =
	'h-10 rounded-full border transition-[background-color,border-color,color,opacity] duration-150';

/**
 * A disabled primary action renders as a quiet flat pill (accent-soft fill, subtle label) instead
 * of the dimmed solid ink block; every other disabled control keeps the shared `opacity-50`.
 */
export function isQuietDisabled(
	type: ButtonType,
	variant: ButtonVariant,
	disabled: boolean
): boolean {
	return disabled && type === 'FILLED' && variant === 'PRIMARY';
}

/**
 * Get the CSS classes for button type and variant combinations.
 * Shared between Button and IconButton. Every action is a pill (see `buttonShapeClasses`).
 * Primary = solid ink (FILLED + PRIMARY), secondary = line border on surface with an
 * accent-soft hover (OUTLINED + TEXT), destructive = danger outline (OUTLINED + DELETE).
 */
export function getButtonTypeVariantClasses(
	type: ButtonType,
	variant: ButtonVariant,
	disabled: boolean
): string {
	switch (type) {
		case 'FILLED':
			switch (variant) {
				case 'PRIMARY':
					return cn(
						disabled ? 'bg-accent-soft border-line' : 'bg-ink border-ink hover:opacity-90',
						buttonFocusRing()
					);
				case 'TEXT':
					return cn(
						'bg-accent-soft border-accent-soft',
						!disabled && 'hover:bg-line hover:border-line',
						buttonFocusRing()
					);
				case 'DELETE':
					return cn('bg-danger border-danger', !disabled && 'hover:opacity-90', buttonFocusRing());
			}
			break;
		case 'OUTLINED':
			switch (variant) {
				case 'PRIMARY':
					return cn('bg-surface border-ink', !disabled && 'hover:bg-accent-soft', buttonFocusRing());
				case 'TEXT':
					return cn('bg-surface border-line', !disabled && 'hover:bg-accent-soft', buttonFocusRing());
				case 'DELETE':
					return cn('bg-surface border-danger', !disabled && 'hover:bg-danger/10', buttonFocusRing());
			}
			break;
	}

	return '';
}

/**
 * Get text color classes for buttons based on type and variant.
 * Used by Button and IconButton.
 */
export function getButtonTextColorClasses(
	type: ButtonType,
	variant: ButtonVariant,
	disabled = false
): string {
	if (isQuietDisabled(type, variant, disabled)) {
		return 'text-ink-subtle';
	}

	if (type === 'FILLED') {
		switch (variant) {
			case 'PRIMARY':
			case 'DELETE':
				return 'text-on-ink';
			case 'TEXT':
				return 'text-ink';
		}
	}

	switch (variant) {
		case 'PRIMARY':
			return 'text-ink';
		case 'TEXT':
			return 'text-ink';
		case 'DELETE':
			return 'text-danger';
	}

	return '';
}

/**
 * Per-key chip styles for HotkeyKbd inside Button.
 */
export function getButtonHotkeyChipClasses(
	type: ButtonType,
	variant: ButtonVariant,
	disabled: boolean
): string {
	const shell =
		'h-5 min-w-5 px-1 rounded-chip flex items-center justify-center font-light leading-none whitespace-nowrap border';

	if (isQuietDisabled(type, variant, disabled)) {
		return cn(shell, 'bg-transparent text-ink-subtle border-line');
	}

	if (type === 'FILLED' && (variant === 'PRIMARY' || variant === 'DELETE')) {
		return cn(
			shell,
			disabled
				? 'bg-on-ink/15 text-on-ink/70 border-on-ink/20'
				: 'bg-on-ink/20 text-on-ink border-on-ink/25'
		);
	}

	const tone = variant === 'DELETE' ? 'text-danger border-danger/70' : 'text-ink border-line';

	return cn(shell, 'bg-transparent', disabled ? 'opacity-60' : '', tone);
}
