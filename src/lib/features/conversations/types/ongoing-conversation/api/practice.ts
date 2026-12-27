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

export interface FindUsedPhrasesRequest {
	conversationId: string;
	message: string;
	phrases: string[];
}

export interface UsedPhrases {
	usedPhrases: string[];
}

export type ConversationRoundCardType = 'FIX_MISTAKE' | 'FILL_GAP' | 'SAY_IT_BETTER' | 'SAME_RULE';

export type ConversationRoundAnswerScore = 'CORRECT' | 'HALF_CORRECT' | 'INCORRECT';

export interface ConversationRoundCard {
	id: string;
	/** Stable across rounds, so answered cards are not repeated. Opaque to the client. */
	key: string;
	type: ConversationRoundCardType;
	/** `FILL_GAP` has `___` in place of the phrase; `SAME_RULE` describes a situation. */
	sentence: string;
	/** `FIX_MISTAKE` only: the wrong part of `sentence`. */
	phrase: string | null;
	/** `FILL_GAP`: the meaning. `SAME_RULE`: the rule. */
	hint: string | null;
}

export interface StartConversationRoundRequest {
	conversationId: string;
	completedCardKeys: string[];
	missedCardKeys: string[];
}

export interface StartedConversationRound {
	gameId: string;
	instruction: ConversationRoundCard[];
}

export interface CheckConversationRoundAnswerRequest {
	gameId: string;
	cardId: string;
	/** Blank means "show answer". */
	answer: string;
}

export interface CheckedConversationRoundAnswer {
	cardId: string;
	score: ConversationRoundAnswerScore;
	correctAnswer: string;
	feedback: string | null;
}

export interface FinishConversationRoundRequest {
	gameId: string;
	/** `hh:mm:ss` */
	duration: string;
}

export interface FinishedConversationRound {
	score: number;
	maxScore: number;
	accuracy: string;
	grade: 'S' | 'A' | 'B' | 'C' | 'D' | 'NA';
	reviewedAnswers: {
		cardId: string;
		key: string;
		type: ConversationRoundCardType;
		score: ConversationRoundAnswerScore;
	}[];
}
