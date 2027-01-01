import { createMutation, useQueryClient } from '@tanstack/svelte-query';
import { authStore } from '$auth/stores';
import type { UpdateSelectedLearningLanguageBody } from '$auth/types';
import { applyMeResponseToUser } from '$auth/utils/apply-me-response-to-user';
import { progressKeys } from '$home/api-client';
import { explanationKeys } from '$aiExplainer/api-client/keys';
import { conversationKeys } from '$conversations/api-client/conversation/keys';
import { wordCaptureKeys } from '$words/api-client/keys';
import { httpPutUpdateSelectedLearningLanguage } from '../api/http-put-update-selected-learning-language';
import { authKeys } from '../keys';

export function createUpdateSelectedLearningLanguageMutation() {
	const queryClient = useQueryClient();

	return createMutation(() => ({
		mutationFn: (body: UpdateSelectedLearningLanguageBody) =>
			httpPutUpdateSelectedLearningLanguage(body),
		onMutate: (body) => {
			const previousUser = authStore.user;

			if (previousUser) {
				authStore.setUser({
					...previousUser,
					selectedLearningLanguage: body.selectedLearningLanguage
				});
			}

			return { previousUser };
		},
		onError: (_error, _body, context) => {
			if (context?.previousUser) {
				authStore.setUser(context.previousUser);
			}
		},
		onSuccess: (me) => {
			const current = authStore.user;
			const previousLanguage = current?.selectedLearningLanguage;

			if (current) {
				authStore.setUser(applyMeResponseToUser(current, me));
			}

			void queryClient.invalidateQueries({ queryKey: authKeys.currentUser() });
			void queryClient.invalidateQueries({ queryKey: authKeys.languageProficiencies() });

			const languageChanged =
				me.selectedLearningLanguage !== undefined && me.selectedLearningLanguage !== previousLanguage;

			if (languageChanged) {
				void queryClient.invalidateQueries({ queryKey: progressKeys.all });
				void queryClient.invalidateQueries({ queryKey: wordCaptureKeys.all });
				void queryClient.invalidateQueries({ queryKey: explanationKeys.all });
				void queryClient.invalidateQueries({ queryKey: conversationKeys.all });
			}
		}
	}));
}
