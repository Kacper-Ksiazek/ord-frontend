import { describe, expect, it } from 'vitest';
import type { CompactConversationMessage, ConversationMessageMistake } from '$conversations/types';
import { buildFixExercises } from './build-fix-exercises';

function userMessage(
	content: string,
	mistakes: ConversationMessageMistake[]
): CompactConversationMessage {
	return { sender: 'USER', content, analysis: { mistakes }, createdAt: '' };
}

describe('buildFixExercises', () => {
	it('keeps only the sentence that contains the mistake', () => {
		const [exercise] = buildFixExercises([
			userMessage('Hi there! The weather were perfect all day. We hiked.', [
				{ phrase: 'The weather were', correctForm: 'The weather was' }
			])
		]);

		expect(exercise).toMatchObject({ before: '', after: ' perfect all day.' });
	});

	it('puts the most serious mistakes first', () => {
		const exercises = buildFixExercises([
			userMessage('one two three', [
				{ phrase: 'one', correctForm: '1', severity: 'MINOR' },
				{ phrase: 'two', correctForm: '2', severity: 'CRITICAL' },
				{ phrase: 'three', correctForm: '3', severity: 'MODERATE' }
			])
		]);

		expect(exercises.map(({ phrase }) => phrase)).toEqual(['two', 'three', 'one']);
	});

	it('gives the same ids and order whatever order the API returns', () => {
		const mistakes = [
			{ phrase: 'he go', correctForm: 'he goes' },
			{ phrase: 'she have', correctForm: 'she has' }
		];
		const content = 'I think he go home and she have fun.';
		const build = (list: ConversationMessageMistake[]) =>
			buildFixExercises([userMessage(content, list)]).map(({ id }) => id);

		expect(build(mistakes)).toEqual(build(mistakes.toReversed()));
		expect(build(mistakes)[0]).toContain('he go');
	});

	it('corrects the other mistakes in the same sentence', () => {
		const [first, second] = buildFixExercises([
			userMessage('I saw couple of deer and it were great.', [
				{ phrase: 'saw couple', correctForm: 'saw a couple' },
				{ phrase: 'it were', correctForm: 'it was' }
			])
		]);

		expect(first).toMatchObject({ before: 'I ', after: ' of deer and it was great.' });
		expect(second).toMatchObject({ before: 'I saw a couple of deer and ', after: ' great.' });
	});

	it('finds a short phrase as a whole word', () => {
		const [exercise] = buildFixExercises([
			userMessage('That was a hour.', [{ phrase: 'a', correctForm: 'an' }])
		]);

		expect(exercise).toMatchObject({ before: 'That was ', after: ' hour.' });
	});

	it('shows the phrase alone when it is not in the message', () => {
		const [exercise] = buildFixExercises([
			userMessage('Something else.', [{ phrase: 'he go', correctForm: 'he goes' }])
		]);

		expect(exercise).toMatchObject({ phrase: 'he go', before: '', after: '' });
	});

	it('skips mistakes without a usable correction and messages without analysis', () => {
		expect(
			buildFixExercises([
				userMessage('he go', [
					{ phrase: 'he go' },
					{ phrase: '', correctForm: 'x' },
					{ phrase: 'he go', correctForm: 'he go' }
				]),
				{ sender: 'USER', content: 'hi', analysis: null, createdAt: '' },
				{ sender: 'AI', content: 'hi', learningTips: null, createdAt: '' }
			])
		).toEqual([]);
	});
});
