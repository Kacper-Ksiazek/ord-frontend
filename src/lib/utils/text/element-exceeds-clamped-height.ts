const LINE_CLAMP_CLASS: Record<number, string> = {
	1: 'line-clamp-1',
	2: 'line-clamp-2'
};

/**
 * True when text exceeds a CSS line-clamp of `lineClamp` lines on `element`.
 * Tailwind line-clamp is toggled off briefly so full scroll height can be read.
 */
export function elementExceedsClampedHeight(element: HTMLElement, lineClamp = 2): boolean {
	if (lineClamp <= 0) {
		return false;
	}

	const clampClass = LINE_CLAMP_CLASS[lineClamp] ?? '';
	if (clampClass) {
		element.classList.remove(clampClass);
	}

	const fullHeight = element.scrollHeight;

	if (clampClass) {
		element.classList.add(clampClass);
	}

	const style = globalThis.getComputedStyle(element);
	const lineHeight = Number.parseFloat(style.lineHeight);

	if (Number.isFinite(lineHeight) && lineHeight > 0) {
		return fullHeight > lineHeight * lineClamp + 1;
	}

	return fullHeight > element.clientHeight + 1;
}
