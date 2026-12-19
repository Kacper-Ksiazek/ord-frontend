export type ProgressBarTone =
	'ink' | 'score-low' | 'score-low-medium' | 'score-medium' | 'score-high' | 'score-perfect';

/** `sm` = `h-1.5`, `md` = `h-2`. */
export type ProgressBarSize = 'sm' | 'md';

export interface ProgressBarProps {
	value: number;
	/** Defaults to 100 */
	max?: number;
	/** Accessible name; required because the bar has no visible label of its own */
	label: string;
	/** `ink` for plain progress; a `score-*` tone when the fill means quality */
	tone?: ProgressBarTone;
	size?: ProgressBarSize;
	class?: string;
}
