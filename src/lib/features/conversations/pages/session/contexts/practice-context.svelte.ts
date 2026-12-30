import { createContext } from 'svelte';

/**
 * `correct` matches the suggested correction; `accepted` and `rejected` come from the AI review;
 * `unreviewed` means the review failed, so the learner compares the two versions themselves.
 */
export type FixResult = 'correct' | 'accepted' | 'rejected' | 'unreviewed' | 'shown';

/** Lives above the summary tabs, so switching to Review or Tips does not lose the answer. */
export type PracticeContext = {
	doneIds: string[];
	/** Put aside to come back after the remaining exercises. */
	postponedIds: string[];
	/** Pinned once the learner starts answering, so a newly found mistake cannot replace it. */
	activeId: string | null;
	answer: string;
	result: FixResult | null;
	/** The AI's comment on an accepted or rejected answer. */
	feedback: string;
	/** Phrases the AI recognised in the learner's messages in another grammatical form. */
	usedPhrases: string[];
};

export const [getPracticeContext, setPracticeContext] = createContext<PracticeContext>();

export function createPracticeContext() {
	const context: PracticeContext = $state({
		doneIds: [],
		postponedIds: [],
		activeId: null,
		answer: '',
		result: null,
		feedback: '',
		usedPhrases: []
	});

	setPracticeContext(context);
}

export function finishExercise(context: PracticeContext, id: string, isDone: boolean) {
	context.postponedIds = context.postponedIds.filter((postponedId) => postponedId !== id);

	if (isDone) context.doneIds.push(id);
	else context.postponedIds.push(id);

	context.activeId = null;
	context.answer = '';
	context.result = null;
	context.feedback = '';
}
