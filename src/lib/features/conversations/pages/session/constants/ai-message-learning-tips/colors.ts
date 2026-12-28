import type { LearningTipCategory } from '$conversations/types';
import {
	getTailwindColorTheme,
	type TailwindColorTheme
} from '$conversations/shared/utils/get-tailwind-colors';

const AI_MESSAGE_LEARNING_TIP_THEMES_MAP: Record<LearningTipCategory, TailwindColorTheme> = {
	GRAMMAR: getTailwindColorTheme('green'),
	VOCABULARY: getTailwindColorTheme('blue'),
	PHRASES: getTailwindColorTheme('purple')
} as const;

export function getAiMessageLearningTipColors(category: LearningTipCategory): TailwindColorTheme {
	return AI_MESSAGE_LEARNING_TIP_THEMES_MAP[category];
}
