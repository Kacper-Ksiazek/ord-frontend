import type {
	CheckedConversationRoundAnswer,
	ConversationRoundCard,
	ConversationRoundCardType
} from '$conversations/types';

export interface PracticeResult extends CheckedConversationRoundAnswer {
	/** What the learner sent; blank when they asked for the answer. */
	answer: string;
}

export interface PracticeRound {
	gameId: string;
	cards: ConversationRoundCard[];
	results: PracticeResult[];
	/** Equal to `cards.length` once the round is over. */
	currentIndex: number;
	/** Text typed for the current card, so a reload or an API error does not lose it. */
	answer: string;
	/** Epoch milliseconds. */
	startedAt: number;
	/** The API has closed the round and counted the points. */
	isFinished: boolean;
}

/** Everything the practice keeps per conversation in IndexedDB. */
export interface PracticeProgress {
	round: PracticeRound | null;
	/** Answered correctly, so they are not asked again. */
	completedCards: { key: string; type: ConversationRoundCardType }[];
	/** Asked again first in the next round. */
	missedCardKeys: string[];
	/** Phrases answered correctly: suggested first above the message field until they are used. */
	practicedPhrases: string[];
	/** Phrases the AI recognised in the learner's messages in another grammatical form. */
	usedPhrases: string[];
}
