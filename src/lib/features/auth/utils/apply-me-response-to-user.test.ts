import { describe, expect, it } from 'vitest';
import type { UserDTO } from '$auth/types';
import { applyMeResponseToUser } from './apply-me-response-to-user';

const baseUser: UserDTO = {
	id: '550e8400-e29b-41d4-a716-446655440000',
	email: 'user@example.com',
	name: 'Test User',
	selectedLearningLanguage: 'ENGLISH'
};

describe('applyMeResponseToUser', () => {
	it('updates learning language and preserves id', () => {
		const next = applyMeResponseToUser(baseUser, { selectedLearningLanguage: 'GERMAN' });

		expect(next.id).toBe(baseUser.id);
		expect(next.selectedLearningLanguage).toBe('GERMAN');
		expect(next.email).toBe(baseUser.email);
	});
});
