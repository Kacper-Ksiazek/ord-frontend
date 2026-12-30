import type { IdentifiableReviewedWordAnswer } from '$games/types';

/** Mirrors `WordAnswerScore.wage` in ord-api (for tests/docs only). */
export const WORD_ANSWER_WAGE = {
	CORRECT: 1,
	HALF_CORRECT: 0.5,
	INCORRECT: 0
} as const;

export interface WordAnswerPointBreakdown {
	earned: number;
	max: number;
}

type AnswerWithOptionalApiPoints = Pick<
	IdentifiableReviewedWordAnswer,
	'id' | 'pointsEarned' | 'maxPoints'
>;

/** True when the finish response includes server-computed display points for every row. */
export function hasWordAnswerDisplayPoints(
	answers: AnswerWithOptionalApiPoints[]
): boolean {
	return (
		answers.length > 0 &&
		answers.every(
			(answer) =>
				typeof answer.pointsEarned === 'number' &&
				typeof answer.maxPoints === 'number' &&
				answer.maxPoints > 0
		)
	);
}

/**
 * Maps API `pointsEarned` / `maxPoints` only. Returns null when any row lacks them —
 * the UI must not invent per-row numbers (see ord-api `withDisplayPoints`).
 */
export function mapApiWordAnswerPoints<T extends AnswerWithOptionalApiPoints>(
	answers: T[]
): Map<string, WordAnswerPointBreakdown> | null {
	if (!hasWordAnswerDisplayPoints(answers)) {
		return null;
	}

	return new Map(
		answers.map((answer) => [
			answer.id,
			{ earned: answer.pointsEarned ?? 0, max: answer.maxPoints ?? 0 }
		])
	);
}