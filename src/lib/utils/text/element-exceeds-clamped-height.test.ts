import { describe, expect, it, vi, afterEach } from 'vitest';
import { elementExceedsClampedHeight } from './element-exceeds-clamped-height';

function elementLike(scrollHeight: number, clientHeight: number, lineClamp: 1 | 2): HTMLElement {
	const classes = new Set<string>(lineClamp === 1 ? ['line-clamp-1'] : ['line-clamp-2']);

	return {
		scrollHeight,
		clientHeight,
		classList: {
			remove: (...names: string[]) => names.forEach((name) => classes.delete(name)),
			add: (...names: string[]) => names.forEach((name) => classes.add(name))
		}
	} as unknown as HTMLElement;
}

describe('elementExceedsClampedHeight', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('returns false when unclamped height fits within lineClamp lines', () => {
		const el = elementLike(40, 40, 2);
		vi.stubGlobal('getComputedStyle', () => ({ lineHeight: '20px' }));

		expect(elementExceedsClampedHeight(el, 2)).toBe(false);
	});

	it('returns true when unclamped height exceeds lineClamp lines', () => {
		const el = elementLike(61, 40, 2);
		vi.stubGlobal('getComputedStyle', () => ({ lineHeight: '20px' }));

		expect(elementExceedsClampedHeight(el, 2)).toBe(true);
	});

	it('falls back to client height when line height is not numeric', () => {
		const el = elementLike(80, 40, 2);
		vi.stubGlobal('getComputedStyle', () => ({ lineHeight: 'normal' }));

		expect(elementExceedsClampedHeight(el, 2)).toBe(true);
	});
});
