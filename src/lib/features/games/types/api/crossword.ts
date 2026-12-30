import type { components } from '@kacper-ksiazek/ord-api-types';
import type { Complete } from './shared';

type CrosswordQuestionSchema = Complete<components['schemas']['CrosswordQuestion']>;

/**
 * `word` is masked: every hidden letter is `*`; some letters, and all spaces and hyphens, are shown.
 * The schema allows a `null` position, but the API places every word before it sends the game.
 */
export type CrosswordQuestion = Omit<CrosswordQuestionSchema, 'position'> & {
	position: NonNullable<CrosswordQuestionSchema['position']>;
};

/** The schema types `board` as `string[][]`, but the API sends `null` for empty cells. */
export type CrosswordInstruction = Omit<
	Complete<components['schemas']['CrosswordInstruction']>,
	'board' | 'questions'
> & { board: (string | null)[][]; questions: CrosswordQuestion[] };

/** `properAnswers` is left out on purpose: the API is removing it. */
export type StartedCrosswordGame = Omit<
	Complete<components['schemas']['StartedCrosswordGameResponse']>,
	'instruction' | 'properAnswers'
> & { instruction: CrosswordInstruction };

export type FinishCrosswordGameRequest = Complete<
	components['schemas']['FinishCrosswordGameRequest']
>;
export type FinishedCrosswordGame = Complete<
	components['schemas']['FinishedGameResponseCrosswordReviewedAnswers']
>;
