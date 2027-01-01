/** Named interlocutor avatars in the product (excludes `AVATAR_DEFAULT`). */
export const CONVERSATION_INTERLOCUTOR_AVATAR_POOL_SIZE = 8;

/**
 * Avatar ids already shown during this create flow, sent as `excludeAvatarIds` so the API
 * does not repeat them until the pool is exhausted.
 */
export function buildExcludeAvatarIdsForRequest(
	shownAvatarIdsInFlow: readonly string[],
	currentAvatarId: string | undefined
): string[] {
	if (shownAvatarIdsInFlow.length >= CONVERSATION_INTERLOCUTOR_AVATAR_POOL_SIZE) {
		return currentAvatarId ? [currentAvatarId] : [];
	}

	return [...shownAvatarIdsInFlow];
}

export function recordAvatarShownInCreateFlow(
	shownAvatarIdsInFlow: readonly string[],
	newAvatarId: string,
	poolWasExhaustedForRequest: boolean
): string[] {
	if (poolWasExhaustedForRequest) {
		return [newAvatarId];
	}

	if (shownAvatarIdsInFlow.includes(newAvatarId)) {
		return [...shownAvatarIdsInFlow];
	}

	return [...shownAvatarIdsInFlow, newAvatarId];
}
