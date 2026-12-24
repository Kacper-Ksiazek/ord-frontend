import { describe, expect, it } from 'vitest';
import { MISTAKE_SEVERITY_CHART_COLORS_MAP } from './mistake-severity-colors';

describe('MISTAKE_SEVERITY_CHART_COLORS_MAP', () => {
	it('maps each severity to a distinct studio token', () => {
		const { MINOR, MODERATE, CRITICAL } = MISTAKE_SEVERITY_CHART_COLORS_MAP;

		expect(MINOR).toBe('var(--studio-ink-subtle)');
		expect(MODERATE).toBe('var(--studio-score-medium)');
		expect(CRITICAL).toBe('var(--studio-danger)');
		expect(new Set([MINOR, MODERATE, CRITICAL]).size).toBe(3);
	});
});
