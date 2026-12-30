import type { ReviewedWordAnswer, WordAnswerScore } from '$games/types';

/** Mirrors `WordAnswerScore.wage` in ord-api. */
const WORD_ANSWER_WAGE: Record<WordAnswerScore, number> = {
	CORRECT: 1,
	HALF_CORRECT: 0.5,
	INCORRECT: 0
};

/** Blank answers are shown as "No answer" and earn no points, same as [INCORRECT] on the API. */
export function getWordAnswerWage(answer: Pick<ReviewedWordAnswer, 'score' | 'userAnswer'>): number {
	if (!answer.userAnswer?.trim()) {
		return 0;
	}

	return WORD_ANSWER_WAGE[answer.score];
}

export interface WordAnswerPointBreakdown {
	earned: number;
	max: number;
}

/**
 * Maps each reviewed word to display points that add up to `totalScore`.
 * Uses the same ratio as `GameReviewService.calculatedWeightedModuleScore` in ord-api.
 */
type AnswerWithOptionalApiPoints = Pick<ReviewedWordAnswer, 'id' | 'score' | 'userAnswer'> & {
	pointsEarned?: number;
	maxPoints?: number;
};

export function distributeWordAnswerPoints<T extends AnswerWithOptionalApiPoints>(
	answers: T[],
	gameMaxScore: number,
	totalScore: number
): Map<string, WordAnswerPointBreakdown> {
	if (answers.length === 0) {
		return new Map();
	}

	if (
		answers.every(
			(answer) => typeof answer.maxPoints === 'number' && answer.maxPoints > 0 && typeof answer.pointsEarned === 'number'
		)
	) {
		return new Map(
			answers.map((answer) => [
				answer.id,
				{ earned: answer.pointsEarned ?? 0, max: answer.maxPoints ?? 0 }
			])
		);
	}

	const maxPerAnswer = Math.trunc(gameMaxScore / answers.length);
	const totalWage = answers.reduce((sum, answer) => sum + getWordAnswerWage(answer), 0);

	if (totalWage === 0) {
		return new Map(answers.map((answer) => [answer.id, { earned: 0, max: maxPerAnswer }]));
	}

	const exactEarned = answers.map(
		(answer) => (getWordAnswerWage(answer) / totalWage) * totalScore
	);
	const floored = exactEarned.map((value) => Math.trunc(value));

	let remainder = totalScore - floored.reduce((sum, value) => sum + value, 0);
	const byFraction = exactEarned
		.map((value, index) => ({ index, fraction: value - floored[index] }))
		.sort((left, right) => right.fraction - left.fraction);

	const earned = [...floored];
	for (const { index } of byFraction) {
		if (remainder <= 0) break;
		earned[index] += 1;
		remainder -= 1;
	}

	return new Map(
		answers.map((answer, index) => [
			answer.id,
			{ earned: earned[index] ?? 0, max: maxPerAnswer }
		])
	);
}