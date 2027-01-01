import { describe, expect, it } from 'vitest';
import {
	CONVERSATION_INTERLOCUTOR_AVATAR_POOL_SIZE,
	buildExcludeAvatarIdsForRequest,
	recordAvatarShownInCreateFlow
} from './flow-shown-avatar-ids';

/** Mock API pool (labeled mock data for evidence). */
const MOCK_AVATAR_POOL = [
	'AVATAR_ALPHA',
	'AVATAR_BETA',
	'AVATAR_GAMMA',
	'AVATAR_DELTA',
	'AVATAR_EPSILON',
	'AVATAR_ZETA',
	'AVATAR_ETA',
	'AVATAR_THETA'
] as const;

type RecordedBody = {
	recentInterlocutors: { avatarId: string; name: string }[];
	excludeAvatarIds?: string[];
};

function mockPickAvatarHonoringExclude(excludeAvatarIds: readonly string[]): string {
	const available = MOCK_AVATAR_POOL.filter((id) => !excludeAvatarIds.includes(id));

	return available[0] ?? MOCK_AVATAR_POOL[0];
}

/** Labeled mock: production-like repeats when the API ignores client hints (2026-01-01 run). */
const MOCK_PRODUCTION_REPEAT_PATTERN = [
	'AVATAR_ALPHA',
	'AVATAR_ALPHA',
	'AVATAR_BETA',
	'AVATAR_GAMMA',
	'AVATAR_GAMMA',
	'AVATAR_DELTA',
	'AVATAR_GAMMA',
	'AVATAR_DELTA'
] as const;

/** Main-branch client: never sends excludeAvatarIds; server still returns repeats. */
function simulateMainBranchFlow(requestCount: number) {
	const requestBodies: RecordedBody[] = [];
	const recentInterlocutors: { avatarId: string; name: string }[] = [];
	const avatarSequence: string[] = [];

	for (let i = 0; i < requestCount; i++) {
		requestBodies.push({
			recentInterlocutors: [...recentInterlocutors]
		});

		const avatarId = MOCK_PRODUCTION_REPEAT_PATTERN[i % MOCK_PRODUCTION_REPEAT_PATTERN.length];
		avatarSequence.push(avatarId);
		recentInterlocutors.unshift({ avatarId, name: `Mock ${i + 1}` });
	}

	return { requestBodies, avatarSequence };
}

function simulateClientAuthoritativeFlow(requestCount: number) {
	const requestBodies: RecordedBody[] = [];
	const shownAvatarIdsInFlow: string[] = [];
	const recentInterlocutors: { avatarId: string; name: string }[] = [];
	let currentAvatarId: string | undefined;
	const avatarSequence: string[] = [];

	for (let i = 0; i < requestCount; i++) {
		const poolExhaustedForRequest =
			shownAvatarIdsInFlow.length >= CONVERSATION_INTERLOCUTOR_AVATAR_POOL_SIZE;
		const excludeAvatarIds = buildExcludeAvatarIdsForRequest(shownAvatarIdsInFlow, currentAvatarId);

		requestBodies.push({
			recentInterlocutors: [...recentInterlocutors],
			...(excludeAvatarIds.length > 0 ? { excludeAvatarIds } : {})
		});

		const avatarId = mockPickAvatarHonoringExclude(excludeAvatarIds);
		avatarSequence.push(avatarId);

		const nextShown = recordAvatarShownInCreateFlow(
			shownAvatarIdsInFlow,
			avatarId,
			poolExhaustedForRequest
		);
		shownAvatarIdsInFlow.length = 0;
		shownAvatarIdsInFlow.push(...nextShown);
		currentAvatarId = avatarId;

		recentInterlocutors.unshift({ avatarId, name: `Mock ${i + 1}` });
	}

	return { requestBodies, avatarSequence };
}

describe('avatar regenerate request flow (mocked API evidence)', () => {
	const REQUEST_COUNT = 8;

	it('BEFORE (main): omits excludeAvatarIds and repeats avatars (mock production pattern)', () => {
		const { requestBodies, avatarSequence } = simulateMainBranchFlow(REQUEST_COUNT);

		expect(requestBodies.every((body) => body.excludeAvatarIds === undefined)).toBe(true);
		expect(requestBodies[7]?.recentInterlocutors).toHaveLength(7);
		expect(requestBodies[7]?.recentInterlocutors?.[0]?.avatarId).toBe('AVATAR_GAMMA');

		expect(avatarSequence).toEqual([...MOCK_PRODUCTION_REPEAT_PATTERN]);
		expect(new Set(avatarSequence).size).toBe(4);
	});

	it('AFTER (branch): accumulates excludeAvatarIds for initial + seven regenerates', () => {
		const { requestBodies, avatarSequence } = simulateClientAuthoritativeFlow(REQUEST_COUNT);

		expect(requestBodies[0]).toEqual({ recentInterlocutors: [] });
		expect(requestBodies[1].excludeAvatarIds).toEqual(['AVATAR_ALPHA']);
		expect(requestBodies[2].excludeAvatarIds).toEqual(['AVATAR_ALPHA', 'AVATAR_BETA']);
		expect(requestBodies[7].excludeAvatarIds).toHaveLength(7);

		expect(new Set(avatarSequence).size).toBe(REQUEST_COUNT);
		expect(avatarSequence).toEqual([...MOCK_AVATAR_POOL]);

		const ninth = simulateClientAuthoritativeFlow(REQUEST_COUNT + 1);
		expect(ninth.requestBodies[8].excludeAvatarIds).toEqual(['AVATAR_THETA']);
		expect(ninth.avatarSequence[8]).toBe('AVATAR_ALPHA');
	});
});
