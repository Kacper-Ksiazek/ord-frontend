import type {
	FinishedWordsTypingGame,
	IdentifiableReviewedWordAnswer,
	StartedWordsTypingGame
} from '$games/types';
import { AxiosError, type AxiosResponse } from 'axios';

export const STARTED_GAME: StartedWordsTypingGame = {
	gameId: '650e8400-e29b-41d4-a716-446655440000',
	instruction: [
		{ id: 'q1', word: '*******', clue: 'A person who lives next door' },
		{ id: 'q2', word: '********', clue: 'Something you keep to remember a trip' }
	]
};

const FINISHED_REVIEWED_ANSWERS: IdentifiableReviewedWordAnswer[] = [
	{
		id: 'q1',
		expectedAnswer: 'neighbour',
		userAnswer: 'neighbour',
		score: 'CORRECT',
		pointsEarned: 300,
		maxPoints: 300
	},
	{
		id: 'q2',
		expectedAnswer: 'souvenir',
		userAnswer: 'suvenir',
		score: 'HALF_CORRECT',
		pointsEarned: 150,
		maxPoints: 300
	}
];

export const FINISHED_GAME: FinishedWordsTypingGame = {
	score: 450,
	maxScore: 600,
	accuracy: '75.00%',
	grade: 'B',
	reviewedAnswers: FINISHED_REVIEWED_ANSWERS
};

export function createApiError(status: number, message: string): AxiosError {
	return new AxiosError('Request failed', undefined, undefined, undefined, {
		status,
		data: { message, status }
	} as AxiosResponse);
}
