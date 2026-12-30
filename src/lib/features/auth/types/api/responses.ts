import type { LanguageName } from '$lib/types/core/domain/languages';

/** Response from `/users/me` profile updates (timezone, learning language, init-account). */
export type MeResponse = {
	name?: string;
	email?: string;
	timezone?: string;
	nativeLanguage?: LanguageName | null;
	selectedLearningLanguage?: LanguageName | null;
	accountInitialized?: boolean;
};
