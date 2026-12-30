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
/** Present on ord-api ≥ PR #194; optional for older API responses. */
export type SentencesWritingScoreBreakdown = {
	answerLengthPoints: number;
	vocabularyPoints: number;
	correctWordUsagePoints: number;
};

export type ReviewedSentence = Complete<
	components['schemas']['ReviewedSentencesWritingSingleTopic']
> & {
	scoreBreakdown?: SentencesWritingScoreBreakdown;
};
export type FinishedSentencesWritingGame = Complete<
	components['schemas']['FinishedGameResponseSetReviewedSentencesWritingSingleTopic']
>;
