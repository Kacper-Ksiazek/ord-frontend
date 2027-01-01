import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	getRecentInterlocutorsFromLocalStorage,
	saveNewInterlocutorToLocalStorage
} from './interlocutor-local-storage';
import { getStorageItem, setStorageItem } from '$lib/utils/local-storage';

vi.mock('$lib/utils/local-storage', () => ({
	getStorageItem: vi.fn(),
	setStorageItem: vi.fn()
}));

describe('interlocutor localStorage', () => {
	beforeEach(() => {
		vi.mocked(getStorageItem).mockReset();
		vi.mocked(setStorageItem).mockReset();
	});

	it('persists avatarId and name under recent_interlocutors', () => {
		vi.mocked(getStorageItem).mockReturnValue([]);

		saveNewInterlocutorToLocalStorage({
			avatarId: 'AVATAR_BETA',
			name: 'Mock Name'
		});

		expect(setStorageItem).toHaveBeenCalledWith('recent_interlocutors', [
			{ avatarId: 'AVATAR_BETA', name: 'Mock Name' }
		]);
	});

	it('returns stored recent interlocutors with avatarId intact', () => {
		vi.mocked(getStorageItem).mockReturnValue([
			{ avatarId: 'AVATAR_GAMMA', name: 'Prior' }
		]);

		expect(getRecentInterlocutorsFromLocalStorage()).toEqual([
			{ avatarId: 'AVATAR_GAMMA', name: 'Prior' }
		]);
	});
});