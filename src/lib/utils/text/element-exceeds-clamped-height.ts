const LINE_CLAMP_CLASS: Record<number, string> = {
	1: 'line-clamp-1',
	2: 'line-clamp-2'
};

/**
 * True when text exceeds a CSS line-clamp of `lineClamp` lines on `element`.
 * Clones the node off-screen so measuring never expands the live layout.
 */
export function elementExceedsClampedHeight(element: HTMLElement, lineClamp = 2): boolean {
	if (lineClamp <= 0) {
		return false;
	}

	const parent = element.parentElement;
	if (!parent) {
		return element.scrollHeight > element.clientHeight + 1;
	}

	const clampClass = LINE_CLAMP_CLASS[lineClamp] ?? '';

	const clone = element.cloneNode(true) as HTMLElement;
	clone.style.position = 'absolute';
	clone.style.visibility = 'hidden';
	clone.style.pointerEvents = 'none';
	clone.style.height = 'auto';
	clone.style.maxHeight = 'none';
	clone.style.width = `${element.getBoundingClientRect().width}px`;
	if (clampClass) {
		clone.classList.remove(clampClass);
	}

	parent.appendChild(clone);
	const fullHeight = clone.scrollHeight;
	clone.remove();

	const style = globalThis.getComputedStyle(element);
	const lineHeight = Number.parseFloat(style.lineHeight);

	if (Number.isFinite(lineHeight) && lineHeight > 0) {
		return fullHeight > lineHeight * lineClamp + 1;
	}

	return fullHeight > element.clientHeight + 1;
}
