import type { ReviewedSentence, SentencesWritingScoreBreakdown } from '$games/types';

/** Mirrors `GamesConfig.GameScoring.ModulesWeights.SentencesWriting` in ord-api. */
const WEIGHTS = {
	answerLength: 0.35,
	vocabulary: 0.5,
	correctWordUsage: 0.15
} as const;

export type CriterionPointsKey = keyof SentencesWritingScoreBreakdown;

/** Max points per criterion when rubric is 10/10; always sums to `maxScoreForTopic`. */
export function getSentencesWritingCriterionMaxPoints(maxScoreForTopic: number): SentencesWritingScoreBreakdown {
	const answerLengthPoints = Math.floor(WEIGHTS.answerLength * maxScoreForTopic);
	const correctWordUsagePoints = Math.floor(WEIGHTS.correctWordUsage * maxScoreForTopic);
	const vocabularyPoints = maxScoreForTopic - answerLengthPoints - correctWordUsagePoints;

	return {
		answerLengthPoints,
		vocabularyPoints,
		correctWordUsagePoints
	};
}

export function sumScoreBreakdown(breakdown: SentencesWritingScoreBreakdown): number {
	return (
		breakdown.answerLengthPoints +
		breakdown.vocabularyPoints +
		breakdown.correctWordUsagePoints
	);
}

export interface CriterionPointsRow {
	key: CriterionPointsKey;
	earned: number;
	max: number;
}

export function getCriterionPointsRows(
	reviewed: Pick<ReviewedSentence, 'maxScore' | 'scoreBreakdown'>
): CriterionPointsRow[] | null {
	const breakdown = reviewed.scoreBreakdown;
	if (!breakdown) {
		return null;
	}

	const max = getSentencesWritingCriterionMaxPoints(reviewed.maxScore);

	return [
		{
			key: 'correctWordUsagePoints',
			earned: breakdown.correctWordUsagePoints,
			max: max.correctWordUsagePoints
		},
		{
			key: 'vocabularyPoints',
			earned: breakdown.vocabularyPoints,
			max: max.vocabularyPoints
		},
		{
			key: 'answerLengthPoints',
			earned: breakdown.answerLengthPoints,
			max: max.answerLengthPoints
		}
	];
}

/** True when rubric shows partial credit but points were gated to zero (API `qualifiesForPoints`). */
export function showsGatedPointsHint(reviewed: ReviewedSentence): boolean {
	if (!reviewed.scoreBreakdown || reviewed.score > 0) {
		return false;
	}

	const { evaluationCriteria } = reviewed;
	const rubricHasPartial =
		evaluationCriteria.vocabulary.score > 0 || evaluationCriteria.answerLength.score > 0;

	const qualifies =
		evaluationCriteria.fitsTopic && evaluationCriteria.correctWordUsage.score > 0;

	return rubricHasPartial && !qualifies;
}