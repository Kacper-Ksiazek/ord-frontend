import type { TabsSupportedTailwindColor } from '$lib/components/navigation/tabs/tabs.types';
import { cn } from '$lib/utils/cn';
import type { WordType } from '$words/types';

const WORD_TYPE_BADGE_COLOR: Record<WordType, TabsSupportedTailwindColor> = {
	NOUN: 'blue',
	VERB: 'red',
	ADJECTIVE: 'green',
	ADVERB: 'orange',
	IDIOM: 'purple',
	PHRASE: 'yellow'
};

export function getWordTypeBadgeColor(type: WordType): TabsSupportedTailwindColor {
	return WORD_TYPE_BADGE_COLOR[type];
}

const WORD_TYPE_SWATCH_SURFACE: Record<WordType, string> = {
	NOUN: 'border-info/25 bg-info/10',
	VERB: 'border-danger/25 bg-danger/10',
	ADJECTIVE: 'border-score-high/30 bg-score-high-soft',
	ADVERB: 'border-score-low-medium/30 bg-score-low-medium-soft',
	IDIOM: 'border-violet-200/70 bg-violet-50 dark:border-violet-800/50 dark:bg-violet-950/50',
	PHRASE: 'border-line bg-highlight'
};

const WORD_TYPE_SWATCH_DOT: Record<WordType, string> = {
	NOUN: 'bg-blue-500',
	VERB: 'bg-red-500',
	ADJECTIVE: 'bg-emerald-500',
	ADVERB: 'bg-orange-500',
	IDIOM: 'bg-violet-500',
	PHRASE: 'bg-amber-500'
};

export function getWordTypeSwatchClasses(type: WordType): string {
	return cn(
		'inline-flex size-5 shrink-0 items-center justify-center rounded-sm border',
		WORD_TYPE_SWATCH_SURFACE[type]
	);
}

export function getWordTypeSwatchDotClasses(type: WordType): string {
	return cn('size-2 rounded-full', WORD_TYPE_SWATCH_DOT[type]);
}

/** Solid fill for stacked distribution bars (word type breakdown). */
export function getWordTypeBarFillClass(type: WordType): string {
	return WORD_TYPE_SWATCH_DOT[type];
}
