import type { components } from '@kacper-ksiazek/ord-api-types';
import type { Complete } from './shared';

/** `word` is masked: every hidden letter is `*`, some may be revealed. */
export type CrosswordQuestion = Complete<components['schemas']['CrosswordQuestion']>;

/** The schema types `board` as `string[][]`, but the API sends `null` for empty cells. */
export type CrosswordInstruction = Omit<
	Complete<components['schemas']['CrosswordInstruction']>,
	'board'
> & { board: (string | null)[][] };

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
