import { createMutation, useQueryClient } from '@tanstack/svelte-query';
import { toast } from '$lib/components/utils/toast';
import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
import { progressKeys } from '$home/api-client';
import * as m from '$lib/paraglide/messages.js';
import { httpDeleteWord } from '../api/http-delete-word';
import { applyOptimisticWordDelete } from '../utils/apply-optimistic-word-delete';
import { invalidateWordCaptureQueries } from '../utils/invalidate-word-capture-queries';
import { wordCaptureKeys } from '../keys';

export type DeleteWordVariables = {
	wordId: string;
	sourceWord?: string;
};

export function createDeleteWordMutation() {
	const queryClient = useQueryClient();

	return createMutation(() => ({
		mutationFn: ({ wordId }: DeleteWordVariables) => httpDeleteWord(wordId),
		onMutate: async ({ wordId }) => {
			await queryClient.cancelQueries({ queryKey: wordCaptureKeys.all });
			applyOptimisticWordDelete(queryClient, wordId);
		},
		onSuccess: (_data, { sourceWord }) => {
			void queryClient.invalidateQueries({ queryKey: progressKeys.all });
			const label = sourceWord?.trim();
			toast.success(
				label
					? m['features.words.inbox.toast.delete_success']({ word: label })
					: m['features.words.inbox.toast.delete_success_generic']()
			);
		},
		onError: (error) => {
			void invalidateWordCaptureQueries(queryClient);
			toast.error(getApiErrorMessage(error, m['features.words.inbox.toast.delete_error']()));
		}
	}));
}
