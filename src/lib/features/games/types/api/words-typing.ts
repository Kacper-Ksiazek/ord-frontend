import type { components } from '@kacper-ksiazek/ord-api-types';
import type { Complete } from './shared';

/** `word` is masked: every hidden letter is `*`. */
export type WordsTypingQuestion = Complete<components['schemas']['WordsTypingQuestion']>;

/** `properAnswers` is left out on purpose: the API is removing it. */
export type StartedWordsTypingGame = Complete<
	Omit<components['schemas']['StartedWordsTypingGameResponse'], 'properAnswers'>
>;
export type FinishWordsTypingGameRequest = Complete<
	components['schemas']['FinishWordsTypingGameRequest']
>;
export type FinishedWordsTypingGame = Complete<
	components['schemas']['FinishedGameResponseSetIdentifiableReviewedWordAnswer']
>;
