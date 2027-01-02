import type { LanguageName } from '$lib/types/core/domain/languages';

type SwitchPhase = 'idle' | 'put' | 'data';

export type LearningLanguageSwitchAttempt = {
	generation: number;
	signal: AbortSignal;
};

class LearningLanguageSwitchStore {
	phase = $state<SwitchPhase>('idle');
	targetLanguage = $state<LanguageName | null>(null);
	generation = $state(0);

	private abortController: AbortController | null = null;

	get isMainContentBlocked(): boolean {
		return this.phase !== 'idle';
	}

	get inFlightPutAbortSignal(): AbortSignal | undefined {
		return this.abortController?.signal;
	}

	isActiveGeneration(generation: number): boolean {
		return generation === this.generation;
	}

	beginPut(target: LanguageName): LearningLanguageSwitchAttempt {
		this.generation += 1;
		this.abortController?.abort();
		this.abortController = new AbortController();

		this.phase = 'put';
		this.targetLanguage = target;

		return { generation: this.generation, signal: this.abortController.signal };
	}

	beginAwaitingData(target: LanguageName, generation?: number) {
		if (generation !== undefined && !this.isActiveGeneration(generation)) {
			return;
		}

		this.phase = 'data';
		this.targetLanguage = target;
	}

	finish(generation?: number) {
		if (generation !== undefined && !this.isActiveGeneration(generation)) {
			return;
		}

		this.phase = 'idle';
		this.targetLanguage = null;
	}
}

export const learningLanguageSwitchStore = new LearningLanguageSwitchStore();
