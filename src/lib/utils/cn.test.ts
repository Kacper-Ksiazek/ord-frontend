import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
	it('joins truthy class names', () => {
		const hidden = false;

		expect(cn('flex', hidden && 'hidden', 'gap-2')).toBe('flex gap-2');
	});

	it('lets later Tailwind utilities win', () => {
		expect(cn('p-2', 'p-4')).toBe('p-4');
	});

	it('merges the custom radius scale', () => {
		expect(cn('rounded-chip', 'rounded-control')).toBe('rounded-control');
		expect(cn('rounded-full', 'rounded-card')).toBe('rounded-card');
		expect(cn('rounded-card', 'rounded-full')).toBe('rounded-full');
		expect(cn('rounded-md', 'rounded-card')).toBe('rounded-card');
		expect(cn('rounded-t-card', 'rounded-t-chip')).toBe('rounded-t-chip');
	});

	it('merges the custom shadow scale', () => {
		expect(cn('shadow-soft', 'shadow-raised')).toBe('shadow-raised');
		expect(cn('shadow-md', 'shadow-overlay')).toBe('shadow-overlay');
		expect(cn('shadow-raised', 'shadow-md')).toBe('shadow-md');
	});

	it('keeps colors and font sizes apart', () => {
		expect(cn('text-ink', 'text-sm')).toBe('text-ink text-sm');
		expect(cn('shadow-raised', 'shadow-line')).toBe('shadow-raised shadow-line');
	});
});
