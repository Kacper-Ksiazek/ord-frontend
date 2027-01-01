import { describe, it, expect } from 'vitest';
import type { ConversationSummaryDTO } from '$conversations/types';
import { groupConversationsByRecencyBucket } from './group-conversations-by-recency-bucket';

function makeConversationSummary(
	overrides: Partial<ConversationSummaryDTO> & Pick<ConversationSummaryDTO, 'id'>
): ConversationSummaryDTO {
	return {
		topic: 'topic',
		language: 'ENGLISH',
		proficiencyLevel: 'B1',
		type: 'SMALL_TALK',
		aiTone: 'FRIENDLY',
		aiInterlocutorName: 'Name',
		aiInterlocutorAvatarId: 'AVATAR_DEFAULT',
		createdAt: '2025-01-01T00:00:00.000Z',
		updatedAt: '2025-01-01T00:00:00.000Z',
		recencyBucket: 'LATER',
		...overrides
	};
}

describe('groupConversationsByRecencyBucket', () => {
	const now = new Date('2027-01-01T15:00:00');

	it('orders sections by shared bucket order regardless of input order', () => {
		const older = makeConversationSummary({
			id: '1',
			updatedAt: '2026-12-20T12:00:00.000Z'
		});
		const today = makeConversationSummary({
			id: '2',
			updatedAt: '2027-01-01T10:00:00.000Z'
		});
		const lastWeekWindow = makeConversationSummary({
			id: '3',
			updatedAt: '2026-12-30T12:00:00.000Z'
		});

		const result = groupConversationsByRecencyBucket([older, today, lastWeekWindow], now);

		expect(result.map((g) => g.section)).toEqual(['today', 'last_7_days', 'earlier']);
		expect(result[1].items).toEqual([lastWeekWindow]);
	});

	it('uses updatedAt for bucketing', () => {
		const item = makeConversationSummary({
			id: 'x',
			createdAt: '2020-01-01T00:00:00.000Z',
			updatedAt: '2027-01-01T08:00:00.000Z'
		});

		const result = groupConversationsByRecencyBucket([item], now);

		expect(result).toEqual([{ section: 'today', bucket: 'today', items: [item] }]);
	});

	it('returns an empty array when there are no conversations', () => {
		expect(groupConversationsByRecencyBucket([], now)).toEqual([]);
	});
});
