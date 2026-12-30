import { createMutation } from '@tanstack/svelte-query';
import type { FindUsedPhrasesRequest } from '$conversations/types';
import { httpPostFindUsedPhrases } from '../api/http-post-find-used-phrases';

export function createFindUsedPhrasesMutation() {
	return createMutation(() => ({
		mutationFn: (body: FindUsedPhrasesRequest) => httpPostFindUsedPhrases(body)
	}));
}
