import { createContext } from 'svelte';
import { createEmptyPractice, type PracticeProgress } from '../utils/practice-round';

/** Lives above the summary tabs, because the message field also needs the practised phrases. */
export const [getPracticeContext, setPracticeContext] = createContext<PracticeProgress>();

export function createPracticeContext() {
	const context: PracticeProgress = $state(createEmptyPractice());

	setPracticeContext(context);
}
