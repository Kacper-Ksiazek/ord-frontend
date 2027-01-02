import { describe, expect, it, beforeEach } from 'vitest';
import { authStore } from '$auth/stores';
import type { UserDTO } from '$auth/types';
import { applyMeResponseToUser } from './apply-me-response-to-user';
import { learningLanguageSwitchStore } from '$auth/stores/learning-language-switch.store.svelte';

const baseUser: UserDTO = {
	id: 'user-1',
	email: 'learner@ord.test',
	name: 'Learner',
	selectedLearningLanguage: 'ENGLISH',
	nativeLanguage: 'POLISH',
	accountInitialized: true
};

describe('learning language mutation generation (stale server response)', () => {
	beforeEach(() => {
		authStore.setUser(structuredClone(baseUser));
		learningLanguageSwitchStore.finish();
	});

	it('documents revert when a superseded PUT success applies GERMAN after EN won', () => {
		const germanAttempt = learningLanguageSwitchStore.beginPut('GERMAN');
		authStore.setUser({ ...baseUser, selectedLearningLanguage: 'GERMAN' });

		learningLanguageSwitchStore.beginPut('ENGLISH');
		authStore.setUser({ ...baseUser, selectedLearningLanguage: 'ENGLISH' });

		const applyStaleGermanSuccess = () => {
			if (!learningLanguageSwitchStore.isActiveGeneration(germanAttempt.generation)) {
				return;
			}

			const current = authStore.user;
			if (current) {
				authStore.setUser(applyMeResponseToUser(current, { selectedLearningLanguage: 'GERMAN' }));
			}
		};

		applyStaleGermanSuccess();

		expect(authStore.user?.selectedLearningLanguage).toBe('ENGLISH');
	});

	it('shows the bug without a generation guard', () => {
		learningLanguageSwitchStore.beginPut('GERMAN');
		authStore.setUser({ ...baseUser, selectedLearningLanguage: 'GERMAN' });

		learningLanguageSwitchStore.beginPut('ENGLISH');
		authStore.setUser({ ...baseUser, selectedLearningLanguage: 'ENGLISH' });

		const applyStaleGermanSuccessWithoutGuard = () => {
			const current = authStore.user;
			if (current) {
				authStore.setUser(applyMeResponseToUser(current, { selectedLearningLanguage: 'GERMAN' }));
			}
		};

		applyStaleGermanSuccessWithoutGuard();

		expect(authStore.user?.selectedLearningLanguage).toBe('GERMAN');
	});
});
