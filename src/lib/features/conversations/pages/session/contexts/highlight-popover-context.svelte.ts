import { getContext, setContext } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';

const HIGHLIGHT_POPOVER_CONTEXT_KEY = Symbol('highlight-popover-context');

export type HighlightPopoverCoordinator = ReturnType<typeof createHighlightPopoverCoordinator>;

/** Ensures at most one inline highlight / words chip popover is open in the session thread. */
export function createHighlightPopoverCoordinator() {
	let openId = $state<string | null>(null);
	const forceCloseHandlers = new SvelteMap<string, () => void>();

	return {
		notifyOpened(id: string) {
			if (openId !== null && openId !== id) {
				forceCloseHandlers.get(openId)?.();
			}
			openId = id;
		},
		notifyClosed(id: string) {
			if (openId === id) {
				openId = null;
			}
		},
		registerForceClose(id: string, close: () => void) {
			forceCloseHandlers.set(id, close);

			return () => {
				forceCloseHandlers.delete(id);
			};
		}
	};
}

export function setHighlightPopoverContext(coordinator: HighlightPopoverCoordinator) {
	setContext(HIGHLIGHT_POPOVER_CONTEXT_KEY, coordinator);
}

const noopHighlightPopoverCoordinator = createHighlightPopoverCoordinator();

export function getHighlightPopoverContext(): HighlightPopoverCoordinator {
	return (
		getContext<HighlightPopoverCoordinator | undefined>(HIGHLIGHT_POPOVER_CONTEXT_KEY) ??
		noopHighlightPopoverCoordinator
	);
}
