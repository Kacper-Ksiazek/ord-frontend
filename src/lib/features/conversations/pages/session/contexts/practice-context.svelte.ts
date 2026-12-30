import { createContext } from 'svelte';
import { createEmptyPractice, type PracticeProgress } from '../utils/practice-round';

export type PracticeContext = PracticeProgress & {
	/** Stored progress has been read, so a new round cannot overwrite it. */
	isRestored: boolean;
};

/** Lives above the summary tabs, because the message field also needs the practiced phrases. */
export const [getPracticeContext, setPracticeContext] = createContext<PracticeContext>();

export function createPracticeContext() {
	const context: PracticeContext = $state({ ...createEmptyPractice(), isRestored: false });

	setPracticeContext(context);
}
