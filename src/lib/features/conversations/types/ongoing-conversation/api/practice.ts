/**
 * Hand-written until `@kacper-ksiazek/ord-api-types` is published with these endpoints.
 * Then replace each type with `components['schemas'][…]` (same names as in the API).
 */

export interface SuggestConversationRepliesRequest {
	conversationId: string;
}

export interface SuggestedConversationReply {
	/** Short description of the direction, in the learner's explanation language. */
	idea: string;
	/** Ready-to-send message in the language being learned. */
	message: string;
}

export interface SuggestedConversationReplies {
	replies: SuggestedConversationReply[];
}

export interface ReviewPracticeAnswerRequest {
	conversationId: string;
	sentence: string;
	phrase: string;
	correctForm: string;
	answer: string;
}

export interface ReviewedPracticeAnswer {
	accepted: boolean;
	feedback: string;
}

export interface FindUsedPhrasesRequest {
	conversationId: string;
	message: string;
	phrases: string[];
}

export interface UsedPhrases {
	usedPhrases: string[];
}
