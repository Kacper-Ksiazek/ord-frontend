import type { ConversationMessageMistakeSeverity } from '$conversations/types';

/** Semantic studio tokens — `var()` resolves in inline styles and stays theme-aware. */
export const MISTAKE_SEVERITY_CHART_COLORS_MAP: Record<ConversationMessageMistakeSeverity, string> =
	{
		MINOR: 'var(--studio-ink-subtle)',
		MODERATE: 'var(--studio-score-medium)',
		CRITICAL: 'var(--studio-danger)'
	};
