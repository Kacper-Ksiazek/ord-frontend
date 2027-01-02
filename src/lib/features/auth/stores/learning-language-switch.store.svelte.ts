import type { LanguageName } from '$lib/types/core/domain/languages';

type SwitchPhase = 'idle' | 'put' | 'data';

class LearningLanguageSwitchStore {
	phase = $state<SwitchPhase>('idle');
	targetLanguage = $state<LanguageName | null>(null);

	get isMainContentBlocked(): boolean {
		return this.phase !== 'idle';
	}

	beginPut(target: LanguageName) {
		this.phase = 'put';
		this.targetLanguage = target;
	}

	beginAwaitingData(target: LanguageName) {
		this.phase = 'data';
		this.targetLanguage = target;
	}

	finish() {
		this.phase = 'idle';
		this.targetLanguage = null;
	}
}

export const learningLanguageSwitchStore = new LearningLanguageSwitchStore();
