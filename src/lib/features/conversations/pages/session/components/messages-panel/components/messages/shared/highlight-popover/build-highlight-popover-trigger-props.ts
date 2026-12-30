import type { HTMLAttributes } from 'svelte/elements';

type TriggerProps = Record<string, unknown>;

interface BuildHighlightPopoverTriggerPropsOptions {
	id: string;
	className: string;
	getIsOpen: () => boolean;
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
	const {
		onclick: bitsOnClick,
		onkeydown: bitsOnKeydown,
		class: _bitsClass,
		id: _bitsId,
		role: _bitsRole,
		tabindex: _bitsTabindex,
		onmouseleave: _bitsOnMouseLeave,
		onblur: _bitsOnBlur,
		...restTriggerProps
	} = triggerProps;

	const bitsOnClickHandler = bitsOnClick as ((e: MouseEvent) => void) | undefined;
	const bitsOnKeydownHandler = bitsOnKeydown as ((e: KeyboardEvent) => void) | undefined;

	return {
		...restTriggerProps,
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

			if (options.getIsOpen() && options.moreThanOneCardAvailable) {
				options.onCycleCard();
			} else {
				bitsOnClickHandler?.(e);

				const openIfStillClosed = () => {
					if (!options.getIsOpen()) {
						options.onRequestOpen();
					}
				};

				if (bitsOnClickHandler) {
					queueMicrotask(openIfStillClosed);
				} else {
					openIfStillClosed();
				}
			}
		},
		onkeydown: (e: KeyboardEvent) => {
			if (e.key === 'Escape' && options.getIsOpen()) {
				e.preventDefault();
				e.stopPropagation();
				options.onClose();

				return;
			}

			if (options.disableInteractions) {
				bitsOnKeydownHandler?.(e);

				return;
			}

			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				e.stopPropagation();

				if (options.getIsOpen() && options.moreThanOneCardAvailable) {
					options.onCycleCard();
				} else if (bitsOnKeydownHandler) {
					bitsOnKeydownHandler(e);
				} else {
					options.onRequestOpen();
				}

				return;
			}

			if (e.key === 'Tab' && options.getIsOpen() && options.onTabWhileOpen?.()) {
				e.preventDefault();
				e.stopPropagation();

				return;
			}

			bitsOnKeydownHandler?.(e);
		}
	} as HTMLAttributes<HTMLSpanElement>;
}
