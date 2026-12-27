import { describe, expect, it } from 'vitest';
import { isFixCorrect } from './is-fix-correct';

const exercise = {
	phrase: "that's sound great",
	correctForm: 'that sounds great',
	before: 'Wow, ',
	after: '!'
};

describe('isFixCorrect', () => {
	it.each(['that sounds great', ' That  sounds great. ', 'Wow, that sounds great!'])(
		'accepts "%s"',
		(answer) => expect(isFixCorrect(answer, exercise)).toBe(true)
	);

	it.each(["that's sound great", 'that sound great', ''])('rejects "%s"', (answer) =>
		expect(isFixCorrect(answer, exercise)).toBe(false)
	);

	it('treats curly and straight apostrophes as the same, but not a missing one', () => {
		const its = { phrase: 'its late', correctForm: "it's late", before: '', after: '' };

		expect(isFixCorrect('it’s late', its)).toBe(true);
		expect(isFixCorrect('its late', its)).toBe(false);
	});

	it('is strict when punctuation or a capital letter is the mistake', () => {
		const comma = { phrase: 'However I', correctForm: 'However, I', before: '', after: '' };
		const capital = { phrase: 'in poland', correctForm: 'in Poland', before: '', after: '' };

		expect(isFixCorrect('However I', comma)).toBe(false);
		expect(isFixCorrect('However, I', comma)).toBe(true);
		expect(isFixCorrect('in poland', capital)).toBe(false);
	});
});
