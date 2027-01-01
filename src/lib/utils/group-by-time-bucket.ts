/** Domain-agnostic recency bucketing; labels stay in the features. */
export type TimeBucket = 'today' | 'yesterday' | 'last_7_days' | 'earlier';

export type TimeBucketGroup<T> = {
	bucket: TimeBucket;
	items: T[];
};

const BUCKET_ORDER: TimeBucket[] = ['today', 'yesterday', 'last_7_days', 'earlier'];

function startOfDay(date: Date): Date {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getTimeBucket(createdAt: Date, now: Date = new Date()): TimeBucket {
	const today = startOfDay(now);
	const yesterday = new Date(today);
	yesterday.setDate(yesterday.getDate() - 1);
	const lastSevenDaysStart = new Date(today);
	lastSevenDaysStart.setDate(lastSevenDaysStart.getDate() - 6);

	const itemDay = startOfDay(createdAt);

	if (itemDay.getTime() === today.getTime()) {
		return 'today';
	}

	if (itemDay.getTime() === yesterday.getTime()) {
		return 'yesterday';
	}

	if (itemDay.getTime() >= lastSevenDaysStart.getTime()) {
		return 'last_7_days';
	}

	return 'earlier';
}

export function groupByTimeBucket<T extends { createdAt?: string | null }>(
	items: T[],
	now: Date = new Date()
): TimeBucketGroup<T>[] {
	const groups = new Map<TimeBucket, T[]>();

	for (const item of items) {
		const bucket = item.createdAt ? getTimeBucket(new Date(item.createdAt), now) : 'earlier';
		const list = groups.get(bucket) ?? [];
		list.push(item);
		groups.set(bucket, list);
	}

	return BUCKET_ORDER.filter((bucket) => groups.has(bucket)).map((bucket) => ({
		bucket,
		items: groups.get(bucket) ?? []
	}));
}
