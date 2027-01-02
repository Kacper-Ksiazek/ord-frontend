import type { QueryClient } from '@tanstack/query-core';
import type { MutationObserverOptions } from '@tanstack/query-core';
import { authStore, learningLanguageSwitchStore } from '$auth/stores';
import type { MeResponse } from '$auth/types/api/responses';
import type { UpdateSelectedLearningLanguageBody } from '$auth/types';
import type { UserDTO } from '$auth/types';
import { applyMeResponseToUser } from '$auth/utils/apply-me-response-to-user';
import { shouldInvalidateLanguageScopedQueries } from '$auth/utils/should-invalidate-language-scoped-queries';
import { progressKeys } from '$home/api-client';
import { explanationKeys } from '$aiExplainer/api-client/keys';
import { conversationKeys } from '$conversations/api-client/conversation/keys';
import { wordCaptureKeys } from '$words/api-client/keys';
import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
import * as m from '$lib/paraglide/messages.js';
import { toast } from '$lib/components/utils/toast';
import {
	DEFAULT_SELECTED_LEARNING_LANGUAGE_PUT_TIMEOUT_MS,
	putSelectedLearningLanguageWithTimeout
} from './put-selected-learning-language-with-timeout';
import { authKeys } from '../keys';

export type SelectedLearningLanguageMutationContext = {
	previousUser?: UserDTO;
	generation: number;
};

export function createUpdateSelectedLearningLanguageMutationOptions(
	queryClient: QueryClient
): MutationObserverOptions<
	MeResponse,
	Error,
	UpdateSelectedLearningLanguageBody,
	SelectedLearningLanguageMutationContext
> {
	return {
		mutationFn: (body: UpdateSelectedLearningLanguageBody) =>
			putSelectedLearningLanguageWithTimeout(body, {
				timeoutMs: DEFAULT_SELECTED_LEARNING_LANGUAGE_PUT_TIMEOUT_MS,
				timeoutMessage: m['features.app-layouts.sidebar-learning-language.switch_timeout'](),
				signal: learningLanguageSwitchStore.inFlightPutAbortSignal
			}),
		onMutate: (body) => {
			const attempt = learningLanguageSwitchStore.beginPut(body.selectedLearningLanguage);

			const previousUser = authStore.user
				? (JSON.parse(JSON.stringify(authStore.user)) as UserDTO)
				: undefined;

			if (authStore.user) {
				authStore.setUser({
					...authStore.user,
					selectedLearningLanguage: body.selectedLearningLanguage
				});
			}

			return { previousUser, generation: attempt.generation };
		},
		onError: (error, _body, context) => {
			if (
				context?.generation !== undefined &&
				!learningLanguageSwitchStore.isActiveGeneration(context.generation)
			) {
				return;
			}

			if (context?.previousUser) {
				authStore.setUser(context.previousUser);
			}

			learningLanguageSwitchStore.finish(context?.generation);

			void queryClient.invalidateQueries({ queryKey: progressKeys.all });
			void queryClient.invalidateQueries({ queryKey: wordCaptureKeys.all });
			void queryClient.invalidateQueries({ queryKey: explanationKeys.all });
			void queryClient.invalidateQueries({ queryKey: conversationKeys.all });

			const timeoutMessage = m['features.app-layouts.sidebar-learning-language.switch_timeout']();
			const updateErrorMessage = m['features.app-layouts.sidebar-learning-language.update_error']();
			const toastMessage =
				error instanceof Error && error.message === timeoutMessage
					? timeoutMessage
					: getApiErrorMessage(error, updateErrorMessage);

			toast.error(toastMessage);
		},
		onSuccess: (me, _body, context) => {
			if (
				context?.generation !== undefined &&
				!learningLanguageSwitchStore.isActiveGeneration(context.generation)
			) {
				return;
			}

			const previousLanguage = context?.previousUser?.selectedLearningLanguage;
			const current = authStore.user;

			if (current) {
				authStore.setUser(applyMeResponseToUser(current, me));
			}

			void queryClient.invalidateQueries({ queryKey: authKeys.currentUser() });
			void queryClient.invalidateQueries({ queryKey: authKeys.languageProficiencies() });

			const languageChanged = shouldInvalidateLanguageScopedQueries(me, previousLanguage);
			const generation = context?.generation;

			if (languageChanged && me.selectedLearningLanguage && generation !== undefined) {
				learningLanguageSwitchStore.beginAwaitingData(me.selectedLearningLanguage, generation);

				void queryClient.invalidateQueries({ queryKey: progressKeys.all });
				void queryClient.invalidateQueries({ queryKey: wordCaptureKeys.all });
				void queryClient.invalidateQueries({ queryKey: explanationKeys.all });
				void queryClient.invalidateQueries({ queryKey: conversationKeys.all });
			} else {
				learningLanguageSwitchStore.finish(generation);
			}
		}
	};
}
