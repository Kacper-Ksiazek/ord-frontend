import { createMutation } from '@tanstack/svelte-query';
import type { ReviewPracticeAnswerRequest } from '$conversations/types';
import { httpPostReviewPracticeAnswer } from '../api/http-post-review-practice-answer';

export function createReviewPracticeAnswerMutation() {
	return createMutation(() => ({
		mutationFn: (body: ReviewPracticeAnswerRequest) => httpPostReviewPracticeAnswer(body)
	}));
}
