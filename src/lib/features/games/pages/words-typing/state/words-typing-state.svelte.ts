import type { WordsTypingQuestion, WordUserAnswer } from '$games/types';
import { cleanWordAnswer } from '../utils/clean-word-answer';

/** API limit; a longer answer would make the whole finish request fail. */
const MAX_ANSWER_LENGTH = 255;

/** Where the player is and what they typed so far. */
export class WordsTypingState {
	readonly questions: WordsTypingQuestion[];
	index = $state(0);
	/** The player asked to finish with clues left unanswered and has to decide. */
	isConfirmingFinish = $state(false);
	#typed = $state<Record<string, string>>({});

	constructor(questions: WordsTypingQuestion[]) {
		this.questions = questions;
	}

	get question(): WordsTypingQuestion {
		return this.questions[this.index];
	}

	get isLast(): boolean {
		return this.index === this.questions.length - 1;
	}

	/** Text of the field, exactly as typed. */
	get typed(): string {
		return this.#typed[this.question.id] ?? '';
	}

	set typed(text: string) {
		this.#typed[this.question.id] = text.slice(0, MAX_ANSWER_LENGTH);
	}

	/** Ready for the API: cleaned up, without the unanswered clues. */
	get answers(): WordUserAnswer[] {
		return this.questions
			.map(({ id, word }) => ({ id, answer: cleanWordAnswer(this.#typed[id] ?? '', word) }))
			.filter(({ answer }) => answer !== '');
	}

	get unansweredCount(): number {
		return this.questions.length - this.answers.length;
	}

	back() {
		this.index = Math.max(this.index - 1, 0);
	}

	next() {
		this.index = Math.min(this.index + 1, this.questions.length - 1);
	}

	goToFirstUnanswered() {
		const { answers } = this;
		const index = this.questions.findIndex(({ id }) => !answers.some((answer) => answer.id === id));

		this.index = Math.max(index, 0);
		this.isConfirmingFinish = false;
	}
}
