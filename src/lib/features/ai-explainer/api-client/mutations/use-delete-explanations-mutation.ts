import { createMutation, useQueryClient } from '@tanstack/svelte-query';
import { toast } from '$lib/components/utils/toast';
import * as m from '$lib/paraglide/messages.js';
import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
import { httpDeleteExplanation } from '../api/http-delete-explanation';
import { explanationKeys } from '../keys';

/** Deletes one or many saved explanations; the list is refetched whether or not every delete succeeded. */
export function createDeleteExplanationsMutation() {
	const queryClient = useQueryClient();

	return createMutation(() => ({
		mutationFn: (ids: string[]) => Promise.all(ids.map((id) => httpDeleteExplanation(id))),
		onError: (error) => {
			toast.error(getApiErrorMessage(error, m['components.utils.errors.try_again_later']()));
		},
		onSettled: () => queryClient.invalidateQueries({ queryKey: explanationKeys.all })
	}));
}
