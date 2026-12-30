import type { MeResponse } from '$auth/types/api/responses';
import type { UserDTO } from '$auth/types';

/**
 * Merges a profile PATCH response into the cached user while keeping fields
 * that `/me` update endpoints do not return (e.g. `id`).
 */
export function applyMeResponseToUser(current: UserDTO, me: MeResponse): UserDTO {
	return {
		...current,
		...(me.name !== undefined ? { name: me.name } : {}),
		...(me.email !== undefined ? { email: me.email } : {}),
		...(me.nativeLanguage !== undefined ? { nativeLanguage: me.nativeLanguage } : {}),
		...(me.selectedLearningLanguage !== undefined
			? { selectedLearningLanguage: me.selectedLearningLanguage }
			: {}),
		...(me.timezone !== undefined ? { timezone: me.timezone } : {}),
		...(me.accountInitialized !== undefined ? { accountInitialized: me.accountInitialized } : {})
	};
}
