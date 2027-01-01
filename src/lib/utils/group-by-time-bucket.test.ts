import { describe, expect, it } from 'vitest';
import { getTimeBucket, groupByTimeBucket } from './group-by-time-bucket';

describe('getTimeBucket', () => {
	const now = new Date('2027-01-01T15:00:00');

	it('returns today for items created today', () => {
		expect(getTimeBucket(new Date('2027-01-01T08:00:00'), now)).toBe('today');
	});

	it('returns yesterday for items created yesterday', () => {
		expect(getTimeBucket(new Date('2026-12-31T20:00:00'), now)).toBe('yesterday');
	});

	it('returns last_7_days for items within the rolling window (not today/yesterday)', () => {
		expect(getTimeBucket(new Date('2026-12-30T12:00:00'), now)).toBe('last_7_days');
		expect(getTimeBucket(new Date('2026-12-26T12:00:00'), now)).toBe('last_7_days');
	});

	it('returns earlier for items older than the last-seven-day window', () => {
		expect(getTimeBucket(new Date('2026-12-20T12:00:00'), now)).toBe('earlier');
		expect(getTimeBucket(new Date('2026-07-01T12:00:00'), now)).toBe('earlier');
	});
});

describe('groupByTimeBucket', () => {
	it('groups items in bucket order and skips empty buckets', () => {
		const groups = groupByTimeBucket(
			[
				{ id: '1', createdAt: '2027-01-01T10:00:00Z' },
				{ id: '2', createdAt: '2026-12-31T10:00:00Z' },
				{ id: '3', createdAt: '2026-12-30T10:00:00Z' }
			],
			new Date('2027-01-01T15:00:00')
		);

		expect(groups.map((group) => group.bucket)).toEqual(['today', 'yesterday', 'last_7_days']);
		expect(groups[0]?.items.map((item) => item.id)).toEqual(['1']);
	});
});
