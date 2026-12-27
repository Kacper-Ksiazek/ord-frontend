import type { QueryClient } from '@tanstack/svelte-query';
import { progressKeys } from '$home';
import { invalidateWordCaptureQueries } from '$words';

/** A finished game changes the points of the played words and the XP, streak and activity on home. */
export function invalidateQueriesAfterGame(queryClient: QueryClient): void {
	void invalidateWordCaptureQueries(queryClient);
	void queryClient.invalidateQueries({ queryKey: progressKeys.all });
}
