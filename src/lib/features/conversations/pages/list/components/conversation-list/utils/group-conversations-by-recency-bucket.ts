import type { ConversationSummaryDTO } from '$conversations/types';
import {
	groupByTimeBucket,
	type TimeBucket,
	type TimeBucketGroup
} from '$lib/utils/group-by-time-bucket';

export type ConversationTimeBucketSectionGroup = TimeBucketGroup<ConversationSummaryDTO> & {
	section: TimeBucket;
};

function activityInstant(conversation: ConversationSummaryDTO): string | null {
	return conversation.updatedAt ?? conversation.createdAt ?? null;
}

/** Groups conversations by last activity using the shared rolling time buckets (not API recencyBucket). */
export function groupConversationsByRecencyBucket(
	items: readonly ConversationSummaryDTO[],
	now: Date = new Date()
): ConversationTimeBucketSectionGroup[] {
	const withActivity = items.map((item) => ({
		item,
		createdAt: activityInstant(item)
	}));

	const groups = groupByTimeBucket(withActivity, now);

	return groups.map((group) => ({
		...group,
		section: group.bucket,
		items: group.items.map(({ item }) => item)
	}));
}
