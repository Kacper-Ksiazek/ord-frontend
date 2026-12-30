import type { Action } from 'svelte/action';

interface DismissParams {
	getIsOpen: () => boolean;
	getTriggerElement: () => HTMLElement | null;
	getContentElement: () => HTMLElement | null;
	close: () => void;
}

/**
 * Closes the popover on pointer down outside the trigger and content. Floating-ui dismiss alone missed
 * clicks on the wide session margins beside the centred message column.
 */
export const highlightPopoverDismissOnPointerDown: Action<HTMLElement, DismissParams> = (
	_node,
	params
) => {
	const onPointerDown = (event: PointerEvent) => {
		if (!params.getIsOpen()) {
			return;
		}

		const target = event.target;

		if (!(target instanceof Node)) {
			return;
		}

		const trigger = params.getTriggerElement();
		const content = params.getContentElement();

		if (trigger?.contains(target) || content?.contains(target)) {
			return;
		}

		params.close();
	};

	document.addEventListener('pointerdown', onPointerDown, true);

	return {
		destroy() {
			document.removeEventListener('pointerdown', onPointerDown, true);
		},
		update(next) {
			params = next;
		}
	};
};
