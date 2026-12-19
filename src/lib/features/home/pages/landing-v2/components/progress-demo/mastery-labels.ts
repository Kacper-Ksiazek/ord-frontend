import * as m from '$lib/paraglide/messages.js';
import type { MasteryLevel } from './progress-demo-data';

const LABELS: Record<MasteryLevel, () => string> = {
	0: m['features.home.landing-v2.progress.mastery_levels.new'],
	1: m['features.home.landing-v2.progress.mastery_levels.seen'],
	2: m['features.home.landing-v2.progress.mastery_levels.learning'],
	3: m['features.home.landing-v2.progress.mastery_levels.familiar'],
	4: m['features.home.landing-v2.progress.mastery_levels.strong'],
	5: m['features.home.landing-v2.progress.mastery_levels.mastered']
};

/** Localized name of a mastery level (0 New … 5 Mastered). */
export function masteryLevelLabel(level: MasteryLevel): string {
	return LABELS[level]();
}
