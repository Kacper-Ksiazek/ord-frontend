/**
 * True when the element's content is taller than its layout box (e.g. under CSS line-clamp).
 */
export function elementExceedsClampedHeight(element: HTMLElement): boolean {
	return element.scrollHeight > element.clientHeight + 1;
}
