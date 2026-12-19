export type ExplanationTimeBucket = 'today' | 'yesterday' | 'this_week' | 'last_week' | 'earlier';

export type ExplanationTimeBucketGroup<T> = {
	bucket: ExplanationTimeBucket;
	items: T[];
};

const BUCKET_ORDER: ExplanationTimeBucket[] = [
	'today',
	'yesterday',
	'this_week',
	'last_week',
	'earlier'
];

function startOfDay(date: Date): Date {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfWeekMonday(date: Date): Date {
	const dayStart = startOfDay(date);
	dayStart.setDate(dayStart.getDate() - ((dayStart.getDay() + 6) % 7));

	return dayStart;
}

export function getExplanationTimeBucket(
	createdAt: Date,
	now: Date = new Date()
): ExplanationTimeBucket {
	const today = startOfDay(now);
	const yesterday = new Date(today);
	yesterday.setDate(yesterday.getDate() - 1);
	const itemDay = startOfDay(createdAt).getTime();

	if (itemDay === today.getTime()) {
		return 'today';
	}

	if (itemDay === yesterday.getTime()) {
		return 'yesterday';
	}

	const thisWeekStart = startOfWeekMonday(now);

	if (createdAt >= thisWeekStart) {
		return 'this_week';
	}

	const lastWeekStart = new Date(thisWeekStart);
	lastWeekStart.setDate(lastWeekStart.getDate() - 7);

	return createdAt >= lastWeekStart ? 'last_week' : 'earlier';
}

/** Groups explanations (newest first stays newest first) into recency buckets for the history list. */
export function groupExplanationsByTimeBucket<T extends { createdAt: string }>(
	items: T[],
	now: Date = new Date()
): ExplanationTimeBucketGroup<T>[] {
	const groups = new Map<ExplanationTimeBucket, T[]>();

	for (const item of items) {
		const bucket = getExplanationTimeBucket(new Date(item.createdAt), now);

		groups.set(bucket, [...(groups.get(bucket) ?? []), item]);
	}

	return BUCKET_ORDER.filter((bucket) => groups.has(bucket)).map((bucket) => ({
		bucket,
		items: groups.get(bucket) ?? []
	}));
}
