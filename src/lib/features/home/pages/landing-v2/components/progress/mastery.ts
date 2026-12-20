export type MasteryLevel = 0 | 1 | 2 | 3 | 4 | 5;

export const MASTERY_MAX_LEVEL = 5;

/** Background token per mastery level — reuses the muted score scale from the theme. */
export const MASTERY_LEVEL_BG: Record<MasteryLevel, string> = {
	0: 'bg-line',
	1: 'bg-score-low',
	2: 'bg-score-low-medium',
	3: 'bg-score-medium',
	4: 'bg-score-high',
	5: 'bg-score-perfect'
};

/** The API sends the level as a plain number; clamp it into the supported 0–5 range. */
export function toMasteryLevel(level: number | undefined | null): MasteryLevel {
	const clamped = Math.min(MASTERY_MAX_LEVEL, Math.max(0, Math.round(level ?? 0)));

	return clamped as MasteryLevel;
}
