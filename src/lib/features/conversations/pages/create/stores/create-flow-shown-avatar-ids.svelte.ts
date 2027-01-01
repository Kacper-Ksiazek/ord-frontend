/** Persists across step-4 unmounts while the user navigates the create wizard. */
let shownAvatarIdsInCreateFlow = $state<string[]>([]);

export function getShownAvatarIdsInCreateFlow(): string[] {
	return shownAvatarIdsInCreateFlow;
}

export function setShownAvatarIdsInCreateFlow(ids: string[]): void {
	shownAvatarIdsInCreateFlow = ids;
}
