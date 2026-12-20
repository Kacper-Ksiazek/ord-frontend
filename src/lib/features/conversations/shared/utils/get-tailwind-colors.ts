import type { TabsSupportedTailwindColor } from '$lib/components/navigation/tabs/tabs.types';

export interface TailwindColorTheme {
	/** Base Tailwind color name used for theme identification */
	twColor: TabsSupportedTailwindColor;
	/** Resting surface for AiAdviceBase cards (before hover) */
	adviceCardBg: string;
	adviceCardBorder: string;
	/** Stronger surface when hovering an expandable AiAdviceBase card */
	adviceCardHover: string;
	/** Icons inside AiAdviceBase */
	adviceIconColor: string;
	/** Subtle tinted chip behind category-type icons (browse-all mode) */
	iconChipBg: string;
	/** Border color classes for larger chrome (e.g. highlight popovers) */
	cardBorder: string;
	/** Text color classes for standard text content */
	text: string;
	/** Color classes for icon elements */
	iconColor: string;
	/** Background and text color classes for highlighted/selected text elements */
	highlightedText: string;
	/** Small swatch matching the highlight color (e.g. a dot after a phrase) */
	highlightSwatch: string;
	/** Border color classes for chip/badge components */
	chipBorder: string;
	/** Optional hover state color classes */
	hover?: string;
	/** Optional active state color classes */
	active?: string;
}

const TailwindColorThemeMap: Partial<Record<TailwindColor, TailwindColorTheme>> = {
	red: {
		twColor: 'red',
		adviceCardBg: 'bg-surface',
		adviceCardBorder: 'border-line',
		adviceCardHover: 'hover:bg-accent-soft',
		adviceIconColor: 'text-ink-muted',
		iconChipBg: 'bg-danger/10',
		cardBorder: 'border-line',
		text: 'text-danger',
		iconColor: 'text-danger',
		highlightedText: 'bg-danger/10 text-ink hover:bg-danger/20',
		highlightSwatch: 'bg-danger/30',
		chipBorder: 'border-danger/25'
	},

	green: {
		twColor: 'green',
		adviceCardBg: 'bg-surface',
		adviceCardBorder: 'border-line',
		adviceCardHover: 'hover:bg-accent-soft',
		adviceIconColor: 'text-ink-muted',
		iconChipBg: 'bg-score-perfect/10',
		cardBorder: 'border-line',
		text: 'text-score-perfect',
		iconColor: 'text-score-perfect',
		highlightedText: 'bg-score-perfect/10 text-ink hover:bg-score-perfect/20',
		highlightSwatch: 'bg-score-perfect/30',
		chipBorder: 'border-score-perfect/25'
	},

	blue: {
		twColor: 'blue',
		adviceCardBg: 'bg-surface',
		adviceCardBorder: 'border-line',
		adviceCardHover: 'hover:bg-accent-soft',
		adviceIconColor: 'text-ink-muted',
		iconChipBg: 'bg-info/10',
		cardBorder: 'border-line',
		text: 'text-info',
		iconColor: 'text-info',
		highlightedText: 'bg-info/10 text-ink hover:bg-info/20',
		highlightSwatch: 'bg-info/30',
		chipBorder: 'border-info/25'
	},

	purple: {
		// No violet token by design: the deprecated purple theme renders neutral.
		twColor: 'purple',
		adviceCardBg: 'bg-surface',
		adviceCardBorder: 'border-line',
		adviceCardHover: 'hover:bg-accent-soft',
		adviceIconColor: 'text-ink-muted',
		iconChipBg: 'bg-ink/10',
		cardBorder: 'border-line',
		text: 'text-ink-body',
		iconColor: 'text-ink-muted',
		highlightedText: 'bg-ink/10 text-ink hover:bg-ink/15',
		highlightSwatch: 'bg-ink/25',
		chipBorder: 'border-line'
	}
};

export function getTailwindColorTheme(color: TailwindColor): TailwindColorTheme {
	const theme = TailwindColorThemeMap[color];

	if (!theme) {
		throw new Error(`Tailwind color theme not found for color: ${color}`);
	}

	return theme;
}
