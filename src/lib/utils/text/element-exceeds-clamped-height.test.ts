import { describe, expect, it } from 'vitest';
import { elementExceedsClampedHeight } from './element-exceeds-clamped-height';

describe('elementExceedsClampedHeight', () => {
	it('returns false when scroll height fits client height', () => {
		const el = document.createElement('p');
		Object.defineProperty(el, 'scrollHeight', { value: 40 });
		Object.defineProperty(el, 'clientHeight', { value: 40 });

		expect(elementExceedsClampedHeight(el)).toBe(false);
	});

	it('returns true when content overflows vertically', () => {
		const el = document.createElement('p');
		Object.defineProperty(el, 'scrollHeight', { value: 80 });
		Object.defineProperty(el, 'clientHeight', { value: 40 });

		expect(elementExceedsClampedHeight(el)).toBe(true);
	});
});
