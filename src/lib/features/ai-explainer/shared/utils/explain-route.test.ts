import { describe, expect, it } from 'vitest';
import {
	explainRoute,
	isValidExplanationId,
	parseExplainPathSegment,
	parseExplainRouteId
} from './explain-route';

const ID = '650e8400-e29b-41d4-a716-446655440000';

describe('parseExplainRouteId', () => {
	it('reads the id from an explanation route', () => {
		expect(parseExplainRouteId(`/explain/${ID}`)).toBe(ID);
		expect(parseExplainRouteId(`/explain/${ID}/`)).toBe(ID);
	});

	it('returns null for the composer, the history page and other paths', () => {
		expect(parseExplainRouteId('/explain')).toBeNull();
		expect(parseExplainRouteId('/explain/history')).toBeNull();
		expect(parseExplainRouteId(`/words/${ID}`)).toBeNull();
	});

	it('returns null when the segment is not a valid explanation id', () => {
		expect(parseExplainRouteId('/explain/nonexistent-id-12345')).toBeNull();
	});
});

describe('parseExplainPathSegment', () => {
	it('reads any single segment after /explain/', () => {
		expect(parseExplainPathSegment('/explain/nonexistent-id-12345')).toBe('nonexistent-id-12345');
		expect(parseExplainPathSegment(`/explain/${ID}`)).toBe(ID);
	});

	it('returns null for the composer and nested explain routes', () => {
		expect(parseExplainPathSegment('/explain')).toBeNull();
		expect(parseExplainPathSegment('/explain/history')).toBeNull();
	});
});

describe('isValidExplanationId', () => {
	it('accepts uuid explanation ids', () => {
		expect(isValidExplanationId(ID)).toBe(true);
	});

	it('rejects malformed ids', () => {
		expect(isValidExplanationId('nonexistent-id-12345')).toBe(false);
		expect(isValidExplanationId('')).toBe(false);
	});
});

describe('explainRoute', () => {
	it('builds the route of one explanation', () => {
		expect(explainRoute(ID)).toBe(`/explain/${ID}`);
	});
});
