import type { components } from '@kacper-ksiazek/ord-api-types';
import type { Complete } from './shared';

export type SentencesWritingTopic = Complete<components['schemas']['SentencesWritingTopic']>;

/** `properAnswers` is left out on purpose: the API is removing it. */
export type StartedSentencesWritingGame = Complete<
	Omit<components['schemas']['StartedSentencesWritingGameResponse'], 'properAnswers'>
>;

/** `answers` maps a topic id to the sentence, 1024 characters at most. */
export type FinishSentencesWritingGameRequest = Complete<
	components['schemas']['FinishSentencesWritingGameRequest']
>;
export type SentencesWritingAnswers = FinishSentencesWritingGameRequest['answers'];
export type ReviewedSentence = Complete<
	components['schemas']['ReviewedSentencesWritingSingleTopic']
>;
export type FinishedSentencesWritingGame = Complete<
	components['schemas']['FinishedGameResponseSetReviewedSentencesWritingSingleTopic']
>;
