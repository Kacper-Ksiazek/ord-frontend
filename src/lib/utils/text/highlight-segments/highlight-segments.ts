import { flatMap } from 'es-toolkit';
import type { HighlightPart, TextCategoryPair } from './highlight-segments.types';
import {
	buildHighlightParts,
	coalesceTrailingPunctuationAfterHighlights,
	findTextRanges,
	mergeRanges
} from './highlight-segments.utils';

/** Highlights text fragments in content based on text-category pairs */
export function highlightText<TCategory extends string | number | symbol>(
	content: string,
	highlights: Array<TextCategoryPair<TCategory>>,
	priorityMap?: Record<TCategory, number>
): HighlightPart<TCategory>[] {
	if (!content || highlights.length === 0) {
		return [{ text: content }];
	}

	const ranges = flatMap(highlights, (highlight) => {
		if (!highlight.text?.trim()) {
			return [];
		}

		return findTextRanges(highlight.text, content, highlight.category);
	});

	const mergedRanges = mergeRanges(ranges, priorityMap);

	return coalesceTrailingPunctuationAfterHighlights(buildHighlightParts(content, mergedRanges));
}
