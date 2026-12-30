import { describe, expect, it } from 'vitest';
import { sanitizeLearningTipNativeEquivalent } from './sanitize-learning-tip-native-equivalent';

describe('sanitizeLearningTipNativeEquivalent', () => {
	it('clears native equivalent when it mirrors example sentence translations', () => {
		const phrase = 'Did you do anything fun or have a chance to relax?';
		const examples = [
			'Did you call your friends or **have a chance to** catch up with them?',
			'Did you go out or stay in for the evening?'
		];
		const wrongNative =
			'Czy zadzwoniłeś do znajomych lub miałeś okazję z nimi porozmawiać? / Czy wyszedłeś, czy zostałeś w domu?';

		expect(sanitizeLearningTipNativeEquivalent(phrase, examples, wrongNative)).toBe('');
	});

	it('clears fragment gloss for long phrase', () => {
		const phrase = "even if the ending didn't win everyone over";
		const examples = [
			'**Even if** the plan fails, we tried.',
			'She stayed, **even if** she was tired.'
		];

		expect(sanitizeLearningTipNativeEquivalent(phrase, examples, 'nawet jeśli / choć')).toBe(
			''
		);
	});

	it('keeps valid single translation', () => {
		const phrase = 'Did you do anything fun or have a chance to relax?';
		const goodNative = 'Czy zrobiłeś coś fajnego albo miałeś okazję odpocząć?';

		expect(
			sanitizeLearningTipNativeEquivalent(phrase, ['Did you go out?'], goodNative)
		).toBe(goodNative);
	});

	it('keeps short phrase with slash-separated equivalents', () => {
		const alternatives = 'mieć okazję / mieć szansę';

		expect(
			sanitizeLearningTipNativeEquivalent(
				'have a chance to',
				['You might **have a chance to** visit soon.'],
				alternatives
			)
		).toBe(alternatives);
	});
});