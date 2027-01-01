import { describe, expect, it } from 'vitest';
import {
	CONVERSATION_INTERLOCUTOR_AVATAR_POOL_SIZE,
	buildExcludeAvatarIdsForRequest,
	recordAvatarShownInCreateFlow
} from './flow-shown-avatar-ids';

const POOL = [
	'AVATAR_ALPHA',
	'AVATAR_BETA',
	'AVATAR_GAMMA',
	'AVATAR_DELTA',
	'AVATAR_EPSILON',
	'AVATAR_ZETA',
	'AVATAR_ETA',
	'AVATAR_THETA'
] as const;

describe('buildExcludeAvatarIdsForRequest', () => {
	it('returns empty list before any avatar was shown', () => {
		expect(buildExcludeAvatarIdsForRequest([], undefined)).toEqual([]);
	});

	it('accumulates every avatar shown in the flow', () => {
		const shown = POOL.slice(0, 3);

		expect(buildExcludeAvatarIdsForRequest(shown, 'AVATAR_GAMMA')).toEqual(shown);
	});

	it('excludes only the current avatar once the pool is exhausted', () => {
		const shown = [...POOL];

		expect(buildExcludeAvatarIdsForRequest(shown, 'AVATAR_THETA')).toEqual(['AVATAR_THETA']);
	});

	it('uses pool size constant of eight named avatars', () => {
		expect(CONVERSATION_INTERLOCUTOR_AVATAR_POOL_SIZE).toBe(8);
		expect(POOL.length).toBe(CONVERSATION_INTERLOCUTOR_AVATAR_POOL_SIZE);
	});
});

describe('recordAvatarShownInCreateFlow', () => {
	it('appends a newly shown avatar id', () => {
		expect(recordAvatarShownInCreateFlow(['AVATAR_ALPHA'], 'AVATAR_BETA', false)).toEqual([
			'AVATAR_ALPHA',
			'AVATAR_BETA'
		]);
	});

	it('resets accumulation after a pool-exhausted regenerate', () => {
		expect(
			recordAvatarShownInCreateFlow(POOL, 'AVATAR_ALPHA', true)
		).toEqual(['AVATAR_ALPHA']);
	});

	it('does not duplicate ids when the api returns an already shown avatar', () => {
		expect(recordAvatarShownInCreateFlow(['AVATAR_ALPHA'], 'AVATAR_ALPHA', false)).toEqual([
			'AVATAR_ALPHA'
		]);
	});
});