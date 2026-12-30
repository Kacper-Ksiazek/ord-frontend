import type { components } from '@kacper-ksiazek/ord-api-types';
import type { GameGrade } from '../domain/game';

/**
 * The generated schema marks every game field optional, but the API always sends (and expects) all
 * of them; a missing value is `null`. Strips the `undefined`s so screens do not guard each field.
 */
export type Complete<T> = T extends (infer Item)[]
	? Complete<Item>[]
	: T extends object
		? { [Key in keyof T]-?: Complete<Exclude<T[Key], undefined>> }
		: T;

export type StartGameRequest = components['schemas']['StartGameRequest'];
export type CancelGameRequest = Complete<components['schemas']['CancelGameRequest']>;

/** `answer` must be 1-255 characters: leave unanswered questions out instead of sending ''. */
export type WordUserAnswer = Complete<components['schemas']['WordUserAnswer']>;
export type ReviewedWordAnswer = Complete<components['schemas']['ReviewedWordAnswer']>;
export type IdentifiableReviewedWordAnswer = Complete<
	components['schemas']['IdentifiableReviewedWordAnswer']
> & {
	/** From ord-api `withDisplayPoints`; omit on older API versions. */
	pointsEarned?: number;
	maxPoints?: number;
};

/** What every start response has in common. */
export interface StartedGame {
	gameId: string;
}

/** What every finish request has in common; `duration` is `hh:mm:ss`. */
export interface FinishGameRequest<TAnswers> {
	gameId: string;
	duration: string;
	answers: TAnswers;
}

/** What every finish response has in common. */
export interface FinishedGame<TReviewedAnswers> {
	score: number;
	maxScore: number;
	grade: GameGrade;
	reviewedAnswers: TReviewedAnswers;
}
