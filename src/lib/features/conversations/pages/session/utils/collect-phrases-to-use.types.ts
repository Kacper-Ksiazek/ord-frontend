import type { AIMessagePhraseTip, AIMessageVocabularyTip } from '$conversations/types';

interface PhraseToUseBase {
	phrase: string;
	meaning: string;
	/** The learner has used it in a message sent after the AI did. */
	isUsed: boolean;
}

export type PhraseToUse = PhraseToUseBase &
	(
		{ type: 'PHRASES'; tip: AIMessagePhraseTip } | { type: 'VOCABULARY'; tip: AIMessageVocabularyTip }
	);
