import { createMutation, useQueryClient } from '@tanstack/svelte-query';
import { createUpdateSelectedLearningLanguageMutationOptions } from './update-selected-learning-language-mutation.options';

export { DEFAULT_SELECTED_LEARNING_LANGUAGE_PUT_TIMEOUT_MS as SELECTED_LEARNING_LANGUAGE_PUT_TIMEOUT_MS } from './put-selected-learning-language-with-timeout';

export function createUpdateSelectedLearningLanguageMutation() {
	const queryClient = useQueryClient();

	return createMutation(() => createUpdateSelectedLearningLanguageMutationOptions(queryClient));
}
