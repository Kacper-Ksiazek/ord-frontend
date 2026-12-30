/** Default offsets — match `bottom-4 right-4` on the toast container. */
export const TOAST_VIEWPORT_DEFAULT_BOTTOM_PX = 16;
export const TOAST_VIEWPORT_DEFAULT_RIGHT_PX = 16;

const GAP_ABOVE_ANCHOR_PX = 12;

export function computeToastBottomPx(
	anchorTop: number,
	viewportHeight: number,
	gapPx = GAP_ABOVE_ANCHOR_PX
): number {
	const lift = viewportHeight - anchorTop + gapPx;

	return Math.max(TOAST_VIEWPORT_DEFAULT_BOTTOM_PX, Math.ceil(lift));
}

class ToastViewportStore {
	bottomPx = $state(TOAST_VIEWPORT_DEFAULT_BOTTOM_PX);
	rightPx = $state(TOAST_VIEWPORT_DEFAULT_RIGHT_PX);

	reset() {
		this.bottomPx = TOAST_VIEWPORT_DEFAULT_BOTTOM_PX;
		this.rightPx = TOAST_VIEWPORT_DEFAULT_RIGHT_PX;
	}

	/** Lifts toasts above `anchor` (e.g. chat composer) so they do not cover its controls. */
	syncAnchor(anchor: HTMLElement, gapPx = GAP_ABOVE_ANCHOR_PX) {
		const update = () => {
			const rect = anchor.getBoundingClientRect();

			if (rect.height === 0 && rect.width === 0) {
				return;
			}

			this.bottomPx = computeToastBottomPx(rect.top, window.innerHeight, gapPx);
		};

		update();

		const resizeObserver = new ResizeObserver(update);
		resizeObserver.observe(anchor);

		window.addEventListener('resize', update);
		window.visualViewport?.addEventListener('resize', update);
		window.visualViewport?.addEventListener('scroll', update);

		return () => {
			resizeObserver.disconnect();
			window.removeEventListener('resize', update);
			window.visualViewport?.removeEventListener('resize', update);
			window.visualViewport?.removeEventListener('scroll', update);
			this.reset();
		};
	}
}

export const toastViewportStore = new ToastViewportStore();
