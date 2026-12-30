import { tick } from 'svelte';

/**
 * Attachment for a block that replaces the control the player just used (finish button), so keyboard
 * and screen reader users continue from it. The element needs `tabindex="-1"`.
 */
export function focusOnMount(node: HTMLElement): void {
	node.focus();
}

/** Like `focusOnMount`, but gives way to a field inside that takes the focus itself. */
export function focusOnMountUnlessTaken(node: HTMLElement): void {
	void tick().then(() => {
		if (document.activeElement === document.body) node.focus({ preventScroll: true });
	});
}
