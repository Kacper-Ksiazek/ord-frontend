import * as m from '$lib/paraglide/messages.js';
import type { TimeBucket } from '$lib/utils/group-by-time-bucket';

/** Shared section headings for time-bucketed lists (words, conversations, explain history). */
export function getTimeBucketLabel(bucket: TimeBucket): string {
	switch (bucket) {
		case 'today':
			return m['features.words.inbox.buckets.today']();
		case 'yesterday':
			return m['features.words.inbox.buckets.yesterday']();
		case 'last_7_days':
			return m['features.words.inbox.buckets.last_7_days']();
		default:
			return m['features.words.inbox.buckets.earlier']();
	}
}
