import type { ConversationMessageMistake } from '$conversations/types';

export interface FixExercise {
	id: string;
	mistake: ConversationMessageMistake;
	/** The learner's own words that need fixing. */
	phrase: string;
	correctForm: string;
	/** Rest of the learner's sentence around `phrase`; empty when it could not be located. */
	before: string;
	after: string;
}
