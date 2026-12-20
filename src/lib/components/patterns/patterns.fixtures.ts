import { BookOpen, CirclePlus, Gamepad2, GraduationCap } from 'lucide-svelte';
import type { PillTone } from '$lib/components/data-display';

/**
 * Plain English fixture data shared by the `Patterns/*` stories. Stories only: not imported by app code.
 */

export interface PatternWord {
	id: string;
	term: string;
	meaning: string;
	meta: string;
	status: string;
	tone: PillTone;
}

export const PATTERN_WORDS: PatternWord[] = [
	{
		id: 'w1',
		term: 'ephemeral',
		meaning: 'lasting for a very short time',
		meta: '67% correct · 3 days ago',
		status: 'Due today',
		tone: 'highlight'
	},
	{
		id: 'w2',
		term: 'meticulous',
		meaning: 'showing great attention to detail',
		meta: '82% correct · yesterday',
		status: 'Strong',
		tone: 'score-high'
	},
	{
		id: 'w3',
		term: 'serendipity',
		meaning: 'a happy accident',
		meta: '41% correct · 5 days ago',
		status: 'Weak',
		tone: 'score-low'
	},
	{
		id: 'w4',
		term: 'ubiquitous',
		meaning: 'found everywhere',
		meta: 'New · today',
		status: 'New',
		tone: 'neutral'
	}
];

export const PATTERN_LEVEL_OPTIONS = [
	{ label: 'All levels', value: null as string | null },
	{ label: 'Beginner', value: 'beginner' },
	{ label: 'Intermediate', value: 'intermediate' },
	{ label: 'Advanced', value: 'advanced' }
];

export const PATTERN_VIEW_TABS = [
	{ id: 'all', label: 'All', count: 128 },
	{ id: 'due', label: 'Due', count: 12 },
	{ id: 'mastered', label: 'Mastered', count: 41 }
];

export const PATTERN_GOALS = [
	{ id: 'g1', label: 'Review 20 words', value: 14, max: 20, tone: 'ink' as const },
	{ id: 'g2', label: 'Practice 3 conversations', value: 2, max: 3, tone: 'score-medium' as const },
	{ id: 'g3', label: 'Learn 5 new words', value: 5, max: 5, tone: 'score-perfect' as const }
];

export const PATTERN_ACTIVITY = [
	{
		id: 'a1',
		title: 'Mastered "meticulous"',
		detail: 'Words',
		when: 'Mon 09:12',
		xp: 20,
		icon: GraduationCap
	},
	{ id: 'a2', title: 'Added 3 words', detail: 'Inbox', when: 'Mon 08:40', xp: 15, icon: CirclePlus },
	{
		id: 'a3',
		title: 'Finished a game round',
		detail: 'Games',
		when: 'Sun 19:05',
		xp: 30,
		icon: Gamepad2
	},
	{
		id: 'a4',
		title: 'Read a new article',
		detail: 'Reading',
		when: 'Sun 12:30',
		xp: 0,
		icon: BookOpen
	}
];

export const PATTERN_SCORES: { label: string; value: string; tone: PillTone }[] = [
	{ label: 'Pronunciation', value: '92', tone: 'score-perfect' },
	{ label: 'Grammar', value: '74', tone: 'score-medium' },
	{ label: 'Vocabulary', value: '58', tone: 'score-low-medium' }
];

export const PATTERN_TOTALS = [
	{ label: 'Words learned', value: '128', meta: '+6 this week' },
	{ label: 'Conversations', value: '24', meta: '3 this week' },
	{ label: 'Time practiced', value: '14h 20m', meta: '35m today' }
];
