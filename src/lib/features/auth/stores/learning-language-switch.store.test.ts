import { describe, expect, it } from 'vitest';
import { learningLanguageSwitchStore } from './learning-language-switch.store.svelte';

describe('learningLanguageSwitchStore', () => {
	it('supersedes an in-flight PUT when a newer switch starts', () => {
		const first = learningLanguageSwitchStore.beginPut('GERMAN');
		const second = learningLanguageSwitchStore.beginPut('ENGLISH');

		expect(first.generation).not.toBe(second.generation);
		expect(learningLanguageSwitchStore.isActiveGeneration(first.generation)).toBe(false);
		expect(learningLanguageSwitchStore.isActiveGeneration(second.generation)).toBe(true);
		expect(first.signal.aborted).toBe(true);
		expect(second.signal.aborted).toBe(false);
	});

	it('ignores finish from a stale generation', () => {
		const first = learningLanguageSwitchStore.beginPut('GERMAN');
		const second = learningLanguageSwitchStore.beginPut('ENGLISH');

		learningLanguageSwitchStore.finish(first.generation);

		expect(learningLanguageSwitchStore.phase).toBe('put');
		expect(learningLanguageSwitchStore.targetLanguage).toBe('ENGLISH');

		learningLanguageSwitchStore.finish(second.generation);

		expect(learningLanguageSwitchStore.phase).toBe('idle');
	});

	it('ignores beginAwaitingData from a stale generation', () => {
		const first = learningLanguageSwitchStore.beginPut('GERMAN');
		learningLanguageSwitchStore.beginPut('ENGLISH');

		learningLanguageSwitchStore.beginAwaitingData('GERMAN', first.generation);

		expect(learningLanguageSwitchStore.phase).toBe('put');
		expect(learningLanguageSwitchStore.targetLanguage).toBe('ENGLISH');
	});
});
