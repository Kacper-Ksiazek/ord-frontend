import type { MessageAnalysisCriteria } from '$conversations/types';
import {
	getTailwindColorTheme,
	type TailwindColorTheme
} from '$conversations/shared/utils/get-tailwind-colors';

const USER_MESSAGE_ANALYSIS_THEMES_MAP: Record<MessageAnalysisCriteria, TailwindColorTheme> = {
	MISTAKES: getTailwindColorTheme('red'),
	STRENGTHS: getTailwindColorTheme('green'),
	SUGGESTIONS: getTailwindColorTheme('blue')
} as const;

export function getUserMessageAnalysisColors(
	criteria: MessageAnalysisCriteria
): TailwindColorTheme {
	return USER_MESSAGE_ANALYSIS_THEMES_MAP[criteria];
}
