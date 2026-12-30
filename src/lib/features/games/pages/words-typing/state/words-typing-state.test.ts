import { describe, expect, it } from 'vitest';
import { WordsTypingState } from './words-typing-state.svelte';

function createState() {
	return new WordsTypingState([
		{ id: 'q1', word: '***', clue: 'It purrs' },
		{ id: 'q2', word: '***', clue: 'It barks' },
		{ id: 'q3', word: '****', clue: 'It swims' }
	]);
}

describe('WordsTypingState', () => {
	it('should keep each answer when moving between clues', () => {
		const state = createState();

		state.typed = 'cat';
		state.next();
		expect(state.typed).toBe('');

		state.typed = 'dog';
		state.back();
		expect(state.typed).toBe('cat');
	});

	it('should stay within the first and the last clue', () => {
		const state = createState();

		state.back();
		expect(state.index).toBe(0);

		state.next();
		state.next();
		state.next();
		expect(state.index).toBe(2);
		expect(state.isLast).toBe(true);
	});

	it('should leave skipped and blank answers out', () => {
		const state = createState();

		state.next();
		state.typed = '   ';
		state.next();
		state.typed = ' fish ';

		expect(state.answers).toEqual([{ id: 'q3', answer: 'fish' }]);
		expect(state.unansweredCount).toBe(2);
	});

	it('should use the last version of a changed answer', () => {
		const state = createState();

		state.typed = 'cta';
		state.next();
		state.back();
		state.typed = 'cat';

		expect(state.answers).toEqual([{ id: 'q1', answer: 'cat' }]);
	});

	it('should cut an answer at the API limit', () => {
		const state = createState();

		state.typed = 'a'.repeat(300);

		expect(state.answers[0].answer).toHaveLength(255);
	});

	it('should return to the first unanswered clue from the finish confirmation', () => {
		const state = createState();

		state.typed = 'cat';
		state.next();
		state.next();
		state.isConfirmingFinish = true;
		state.goToFirstUnanswered();

		expect(state.index).toBe(1);
		expect(state.isConfirmingFinish).toBe(false);
	});
});
