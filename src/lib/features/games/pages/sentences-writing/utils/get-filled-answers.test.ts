import { describe, expect, it } from 'vitest';
import { getFilledAnswers } from './get-filled-answers';

describe('getFilledAnswers', () => {
	it('should trim answers and leave out the empty ones', () => {
		expect(getFilledAnswers({ a: '  My cat sleeps.\n', b: '', c: ' \n ' })).toEqual({
			a: 'My cat sleeps.'
		});
	});
});
