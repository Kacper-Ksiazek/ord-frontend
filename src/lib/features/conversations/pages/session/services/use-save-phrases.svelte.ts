import { isAxiosError } from 'axios';
import { onMount } from 'svelte';
import { toast } from '$lib/components/utils/toast';
import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
import * as m from '$lib/paraglide/messages.js';
import {
	createCreateWordsMutation,
	createWordFillGapsMutation,
	httpPostLookupDefinedWords
} from '$words';
import { getConversationContext } from '../contexts/conversation-context.svelte';

/** Longest text the word fields accept. */
const MAX_WORD_FIELD_LENGTH = 255;

export interface PhraseToSave {
	phrase: string;
	/** Known from the learning tip; the AI fills in what is missing. */
	meaning?: string;
	translation?: string;
}

const toKey = (phrase: string) => phrase.trim().toLocaleLowerCase();
const clip = (value: string | null | undefined) =>
	value?.trim().slice(0, MAX_WORD_FIELD_LENGTH) || null;

/** Adds phrases to the vocabulary, one tap each. Knows which of them are already there. */
export function useSavePhrases(phrases: string[]) {
	const { language } = getConversationContext();
	const { mutateAsync: fillGaps } = createWordFillGapsMutation();
	const { mutateAsync: createWords } = createCreateWordsMutation();

	const savedKeys = $state<string[]>([]);
	let savingKey = $state<string | null>(null);

	onMount(() => {
		if (phrases.length === 0) return;

		httpPostLookupDefinedWords({ language, sourceWords: phrases })
			.then(({ words }) => savedKeys.push(...words.map(({ sourceWord }) => toKey(sourceWord))))
			.catch((error) => console.error('Failed to look up saved phrases:', error));
	});

	async function save({ phrase, meaning, translation }: PhraseToSave) {
		const key = toKey(phrase);
		const sourceWord = clip(phrase);

		if (!sourceWord || savingKey !== null || savedKeys.includes(key)) return;

		savingKey = key;

		const aiToast = toast.aiProgress(
			m['components.utils.toast.ai_thinking_1'](),
			m['components.utils.toast.title_ai_pending']()
		);
		const errorMessage = m['features.conversation.session.summary.practice.save.error']();

		try {
			const known = { sourceWord, translation: clip(translation), definition: clip(meaning) };
			const { items } = await fillGaps({ language, items: [known] });
			const filled = items?.[0];
			const word = {
				translation: known.translation ?? clip(filled?.translation),
				definition: known.definition ?? clip(filled?.definition),
				type: filled?.type
			};

			if (filled?.error || !word.translation || !word.definition || !word.type) {
				aiToast.error(errorMessage);

				return;
			}

			await createWords([
				{
					sourceWord,
					language,
					translation: word.translation,
					definition: word.definition,
					type: word.type,
					extraMark: filled?.extraMark ?? null
				}
			]);
			savedKeys.push(key);
			aiToast.success(
				m['features.conversation.session.summary.practice.save.success']({ phrase: sourceWord })
			);
		} catch (error) {
			if (isAxiosError(error) && error.response?.status === 409) {
				savedKeys.push(key);
				aiToast.success(
					m['features.conversation.session.summary.practice.save.already_saved']({
						phrase: sourceWord
					})
				);

				return;
			}

			console.error('Failed to save a phrase:', error);
			aiToast.error(getApiErrorMessage(error, errorMessage));
		} finally {
			savingKey = null;
		}
	}

	return {
		isSaved: (phrase: string) => savedKeys.includes(toKey(phrase)),
		isSaving: (phrase: string) => savingKey === toKey(phrase),
		get isBusy() {
			return savingKey !== null;
		},
		save
	};
}
