import type { ReviewPracticeAnswerRequest, ReviewedPracticeAnswer } from '$conversations/types';
import { api } from '$lib/api-client/axios';

export async function httpPostReviewPracticeAnswer(
	body: ReviewPracticeAnswerRequest
): Promise<ReviewedPracticeAnswer> {
	const response = await api.post<ReviewedPracticeAnswer>(
		'/api/v1/conversations/ongoing/user/review-practice-answer',
		body
	);

	return response.data;
}
