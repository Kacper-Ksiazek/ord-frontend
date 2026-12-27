/** Scrolls the focused cell clear of the keyboard and the current clue (the cell's scroll margins). */
export function revealFocusedCell(node: HTMLElement) {
	if (!node.contains(document.activeElement)) return;

	document.activeElement?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

/**
 * Attachment that publishes how much of the page the on-screen keyboard covers. Phones do not shrink
 * the layout when the keyboard opens, so `bottom: 0` alone ends up behind it.
 *
 * - `--covered-bottom`: height behind the keyboard
 * - `--covered-top`: height the browser scrolled out of view above
 */
export function trackVisibleViewport(node: HTMLElement): (() => void) | undefined {
	const viewport = window.visualViewport;

	if (!viewport) return undefined;

	const update = () => {
		// Zoomed in with a pinch: the hidden part is the player's choice, not the keyboard.
		const isZoomed = viewport.scale > 1.01;
		const top = isZoomed ? 0 : viewport.offsetTop;
		const bottom = isZoomed ? 0 : window.innerHeight - viewport.height - top;

		node.style.setProperty('--covered-top', `${Math.max(top, 0)}px`);
		node.style.setProperty('--covered-bottom', `${Math.max(bottom, 0)}px`);
	};

	/** The keyboard opened over the cell that was just tapped. */
	const handleResize = () => {
		update();
		revealFocusedCell(node);
	};

	update();
	viewport.addEventListener('resize', handleResize);
	viewport.addEventListener('scroll', update);

	return () => {
		viewport.removeEventListener('resize', handleResize);
		viewport.removeEventListener('scroll', update);
	};
}
