import { createMutation, useQueryClient } from '@tanstack/svelte-query';
import { authStore, learningLanguageSwitchStore } from '$auth/stores';
import type { UpdateSelectedLearningLanguageBody } from '$auth/types';
import { applyMeResponseToUser } from '$auth/utils/apply-me-response-to-user';
import { shouldInvalidateLanguageScopedQueries } from '$auth/utils/should-invalidate-language-scoped-queries';
import { progressKeys } from '$home/api-client';
import { explanationKeys } from '$aiExplainer/api-client/keys';
import { conversationKeys } from '$conversations/api-client/conversation/keys';
import { wordCaptureKeys } from '$words/api-client/keys';
import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
import * as m from '$lib/paraglide/messages.js';
import { toast } from '$lib/components/utils/toast';
import { httpPutUpdateSelectedLearningLanguage } from '../api/http-put-update-selected-learning-language';
import { authKeys } from '../keys';

export const SELECTED_LEARNING_LANGUAGE_PUT_TIMEOUT_MS = 10_000;

export function createUpdateSelectedLearningLanguageMutation() {
	const queryClient = useQueryClient();

	return createMutation(() => ({
		mutationFn: async (body: UpdateSelectedLearningLanguageBody) => {
			const controller = new AbortController();
			const timeoutId = setTimeout(
				() => controller.abort(),
				SELECTED_LEARNING_LANGUAGE_PUT_TIMEOUT_MS
			);

			try {
				return await httpPutUpdateSelectedLearningLanguage(body, controller.signal);
			} catch (error) {
				if (controller.signal.aborted) {
					throw new Error(m['features.app-layouts.sidebar-learning-language.switch_timeout']());
				}

				throw error;
			} finally {
				clearTimeout(timeoutId);
			}
		},
		onMutate: (body) => {
			learningLanguageSwitchStore.beginPut(body.selectedLearningLanguage);

			const previousUser = authStore.user;

			if (previousUser) {
				authStore.setUser({
					...previousUser,
					selectedLearningLanguage: body.selectedLearningLanguage
				});
			}

			return { previousUser };
		},
		onError: (error, _body, context) => {
			if (context?.previousUser) {
				authStore.setUser(context.previousUser);
			}

			learningLanguageSwitchStore.finish();
			toast.error(
				getApiErrorMessage(error, m['features.app-layouts.sidebar-learning-language.update_error']())
			);
		},
		onSuccess: (me, _body, context) => {
			const previousLanguage = context?.previousUser?.selectedLearningLanguage;
			const current = authStore.user;

			if (current) {
				authStore.setUser(applyMeResponseToUser(current, me));
			}

			void queryClient.invalidateQueries({ queryKey: authKeys.currentUser() });
			void queryClient.invalidateQueries({ queryKey: authKeys.languageProficiencies() });

			const languageChanged = shouldInvalidateLanguageScopedQueries(me, previousLanguage);

			if (languageChanged && me.selectedLearningLanguage) {
				learningLanguageSwitchStore.beginAwaitingData(me.selectedLearningLanguage);

				void queryClient.invalidateQueries({ queryKey: progressKeys.all });
				void queryClient.invalidateQueries({ queryKey: wordCaptureKeys.all });
				void queryClient.invalidateQueries({ queryKey: explanationKeys.all });
				void queryClient.invalidateQueries({ queryKey: conversationKeys.all });
			} else {
				learningLanguageSwitchStore.finish();
			}
		}
	}));
}
