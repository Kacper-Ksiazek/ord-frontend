import { mergeProps } from 'svelte-toolbelt';
import type { HTMLAttributes } from 'svelte/elements';

type TriggerProps = Record<string, unknown>;

interface BuildHighlightPopoverTriggerPropsOptions {
	id: string;
	className: string;
	isOpen: boolean;
	moreThanOneCardAvailable: boolean;
	disableInteractions?: boolean;
	preventSelectionOnClick?: boolean;
	onClose: () => void;
	/** When bits-ui does not toggle open (common on touch), promote click to open. */
	onRequestOpen: () => void;
	onCycleCard: () => void;
	onResetActiveCard: () => void;
	/** Return true when Tab while open should cycle cards instead of moving focus. */
	onTabWhileOpen?: () => boolean;
}

/**
 * Composes bits-ui Popover.Trigger handlers with highlight-specific click / keyboard behaviour without
 * dropping hover (`onpointerenter` / `onpointerleave`) handlers.
 */
export function buildHighlightPopoverTriggerProps(
	triggerProps: TriggerProps,
	options: BuildHighlightPopoverTriggerPropsOptions
): HTMLAttributes<HTMLSpanElement> {
	const bitsOnClick = triggerProps.onclick as ((e: MouseEvent) => void) | undefined;
	const bitsOnKeydown = triggerProps.onkeydown as ((e: KeyboardEvent) => void) | undefined;

	return mergeProps(triggerProps, {
		id: options.id,
		role: 'button',
		tabindex: 0,
		class: options.className,
		onmouseleave: options.onResetActiveCard,
		onblur: options.onResetActiveCard,
		onclick: (e: MouseEvent) => {
			e.preventDefault();
			e.stopPropagation();

			if (options.preventSelectionOnClick) {
				window.getSelection()?.removeAllRanges();
			}

			if (options.disableInteractions) {
				return;
			}

			if (options.isOpen && options.moreThanOneCardAvailable) {
				options.onCycleCard();
			} else {
				bitsOnClick?.(e);

				if (!options.isOpen) {
					options.onRequestOpen();
				}
			}
		},
		onkeydown: (e: KeyboardEvent) => {
			if (e.key === 'Escape' && options.isOpen) {
				e.preventDefault();
				e.stopPropagation();
				options.onClose();

				return;
			}

			if (options.disableInteractions) {
				bitsOnKeydown?.(e);

				return;
			}

			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				e.stopPropagation();

				if (options.isOpen && options.moreThanOneCardAvailable) {
					options.onCycleCard();
				} else {
					bitsOnKeydown?.(e);
				}

				return;
			}

			if (e.key === 'Tab' && options.isOpen && options.onTabWhileOpen?.()) {
				e.preventDefault();
				e.stopPropagation();

				return;
			}

			bitsOnKeydown?.(e);
		}
	}) as HTMLAttributes<HTMLSpanElement>;
}
