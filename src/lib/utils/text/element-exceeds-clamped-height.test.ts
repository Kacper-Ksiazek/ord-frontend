import { describe, expect, it } from 'vitest';
import { elementExceedsClampedHeight } from './element-exceeds-clamped-height';

function elementLike(scrollHeight: number, clientHeight: number): HTMLElement {
	return { scrollHeight, clientHeight } as HTMLElement;
}

describe('elementExceedsClampedHeight', () => {
	it('returns false when scroll height fits client height', () => {
		expect(elementExceedsClampedHeight(elementLike(40, 40))).toBe(false);
	});

	it('returns true when content overflows vertically', () => {
		expect(elementExceedsClampedHeight(elementLike(80, 40))).toBe(true);
	});
});
