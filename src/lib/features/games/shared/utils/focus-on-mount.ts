/**
 * Attachment for a block that replaces the control the player just used (finish button), so keyboard
 * and screen reader users continue from it. The element needs `tabindex="-1"`.
 */
export function focusOnMount(node: HTMLElement): void {
	node.focus();
}
