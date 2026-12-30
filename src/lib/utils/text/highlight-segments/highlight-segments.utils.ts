import { uniq } from 'es-toolkit';
import type { HighlightRange, HighlightPart } from './highlight-segments.types';

function escapeRegex(str: string): string {
	return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function findTextRanges<TCategory extends string | number | symbol>(
	text: string,
	content: string,
	category: TCategory
): HighlightRange<TCategory>[] {
	const ranges: HighlightRange<TCategory>[] = [];
	const escapedText = escapeRegex(text);
	const regex = new RegExp(escapedText, 'gi');

	let match;
	let lastIndex = 0;

	while ((match = regex.exec(content)) !== null) {
		if (match.index === lastIndex && match[0].length === 0) {
			regex.lastIndex++;
			continue;
		}
		lastIndex = regex.lastIndex;

		ranges.push({
			start: match.index,
			end: match.index + match[0].length,
			category,
			text: match[0]
		});
	}

	return ranges;
}

export function mergeRanges<TCategory extends string | number | symbol>(
	ranges: HighlightRange<TCategory>[],
	priorityMap?: Record<TCategory, number>
): HighlightRange<TCategory>[] {
	if (ranges.length === 0) {
		return [];
	}

	const getPriority = (category: TCategory): number => {
		if (priorityMap) {
			return priorityMap[category] ?? 0;
		}
		const uniqueCategories = uniq(ranges.map((r) => r.category));

		return uniqueCategories.indexOf(category);
	};

	ranges.sort((a, b) => {
		if (a.start !== b.start) {
			return a.start - b.start;
		}

		return getPriority(b.category) - getPriority(a.category);
	});

	const merged: HighlightRange<TCategory>[] = [];
	let current = ranges[0];

	for (let i = 1; i < ranges.length; i++) {
		const next = ranges[i];

		if (next.start <= current.end) {
			const nextPriority = getPriority(next.category);
			const currentPriority = getPriority(current.category);

			if (nextPriority > currentPriority) {
				current = next;
			} else if (next.end > current.end) {
				current = { ...current, end: next.end };
			}
		} else {
			merged.push(current);
			current = next;
		}
	}

	merged.push(current);

	return merged;
}

function trimRangeToVisibleText<TCategory extends string | number | symbol>(
	content: string,
	range: HighlightRange<TCategory>
): HighlightRange<TCategory> {
	let start = range.start;
	let end = range.end;

	while (start < end && /\s/.test(content.charAt(start))) {
		start += 1;
	}

	while (end > start && /\s/.test(content.charAt(end - 1))) {
		end -= 1;
	}

	return {
		...range,
		start,
		end,
		text: content.substring(start, end)
	};
}

export function buildHighlightParts<TCategory extends string | number | symbol>(
	content: string,
	mergedRanges: HighlightRange<TCategory>[]
): HighlightPart<TCategory>[] {
	if (mergedRanges.length === 0) {
		return [{ text: content }];
	}

	const parts: HighlightPart<TCategory>[] = [];
	let lastIndex = 0;

	for (const merged of mergedRanges) {
		const range = trimRangeToVisibleText(content, merged);

		if (range.start >= range.end) {
			continue;
		}

		if (range.start > lastIndex) {
			parts.push({ text: content.substring(lastIndex, range.start) });
		}

		parts.push({
			text: content.substring(range.start, range.end),
			highlight: range.category
		});

		lastIndex = range.end;
	}

	if (lastIndex < content.length) {
		parts.push({ text: content.substring(lastIndex) });
	}

	return parts;
}
