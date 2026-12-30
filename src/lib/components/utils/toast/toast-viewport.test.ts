import { describe, expect, it } from 'vitest';
import { computeToastBottomPx, TOAST_VIEWPORT_DEFAULT_BOTTOM_PX } from './toast-viewport.svelte';

describe('computeToastBottomPx', () => {
	it('lifts the toast above the anchor with a gap', () => {
		expect(computeToastBottomPx(820, 900, 12)).toBe(900 - 820 + 12);
	});

	it('never goes below the default bottom offset', () => {
		expect(computeToastBottomPx(897, 900, 12)).toBe(TOAST_VIEWPORT_DEFAULT_BOTTOM_PX);
	});
});
