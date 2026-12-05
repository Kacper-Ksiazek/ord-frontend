/**
 * DEMO ONLY — static data shaped like the planned `GET /progress/overview`, `GET /progress/events`
 * and the new `WordProgressDTO` (mastery levels 0–5, spaced repetition) from the ord-api
 * "Option B" plan. Nothing here is fetched; replace with TanStack queries once the API ships.
 */

export type MasteryLevel = 0 | 1 | 2 | 3 | 4 | 5;

export const MASTERY_MAX_LEVEL = 5;

export interface DemoProgressOverview {
	xp: {
		total: number;
		today: number;
		level: number;
		xpIntoLevel: number;
		xpForNextLevel: number;
	};
	streak: {
		current: number;
		longest: number;
		activeToday: boolean;
		/** Oldest → newest, last 14 local days. */
		lastDays: { date: string; xp: number }[];
	};
	mastery: {
		/** Index = mastery level 0..5. */
		distribution: [number, number, number, number, number, number];
		dueToday: number;
		masteredTotal: number;
		masteredThisWeek: number;
	};
}

export type DemoAchievementPeriod = 'DAY' | 'WEEK';

export interface DemoAchievement {
	code: string;
	title: string;
	period: DemoAchievementPeriod;
	progress: number;
	target: number;
	xpBonus: number;
	unlockedAt: string | null;
}

export type DemoActivityKind =
	'GAME_COMPLETED' | 'WORD_MASTERED' | 'WORD_ADDED' | 'ACHIEVEMENT_UNLOCKED';

export interface DemoActivityEvent {
	id: string;
	kind: DemoActivityKind;
	title: string;
	detail: string;
	xp: number;
	at: string;
}

export interface DemoDueWord {
	id: string;
	sourceWord: string;
	translation: string;
	masteryLevel: MasteryLevel;
	correctCount: number;
	incorrectCount: number;
	lastReviewedAt: string;
	nextReviewAt: string;
}

const XP_PER_DAY = [0, 140, 95, 210, 0, 60, 180, 120, 75, 260, 130, 90, 155, 180];

export const demoOverview: DemoProgressOverview = {
	xp: {
		total: 8_420,
		today: 180,
		level: 12,
		xpIntoLevel: 640,
		xpForNextLevel: 1_000
	},
	streak: {
		current: 9,
		longest: 21,
		activeToday: true,
		lastDays: XP_PER_DAY.map((xp, index) => ({
			date: new Date(Date.UTC(2026, 10, 15 + index)).toISOString().slice(0, 10),
			xp
		}))
	},
	mastery: {
		distribution: [34, 41, 28, 22, 17, 96],
		dueToday: 18,
		masteredTotal: 96,
		masteredThisWeek: 7
	}
};

export const demoAchievements: DemoAchievement[] = [
	{
		code: 'WORDS_ADDED_DAILY_10',
		title: 'Add 10 words today',
		period: 'DAY',
		progress: 7,
		target: 10,
		xpBonus: 30,
		unlockedAt: null
	},
	{
		code: 'WORDS_MASTERED_DAILY_10',
		title: 'Master 10 words today',
		period: 'DAY',
		progress: 3,
		target: 10,
		xpBonus: 50,
		unlockedAt: null
	},
	{
		code: 'WORDS_ADDED_WEEKLY_50',
		title: 'Add 50 words this week',
		period: 'WEEK',
		progress: 50,
		target: 50,
		xpBonus: 50,
		unlockedAt: '2026-11-27T18:42:00Z'
	},
	{
		code: 'WORDS_MASTERED_WEEKLY_30',
		title: 'Master 30 words this week',
		period: 'WEEK',
		progress: 7,
		target: 30,
		xpBonus: 100,
		unlockedAt: null
	}
];

export const demoActivity: DemoActivityEvent[] = [
	{
		id: 'e1',
		kind: 'GAME_COMPLETED',
		title: 'Crossword completed',
		detail: 'Grade A · Hard · 92% accuracy',
		xp: 112,
		at: '2026-11-28T09:14:00Z'
	},
	{
		id: 'e2',
		kind: 'WORD_MASTERED',
		title: 'Mastered “serendipity”',
		detail: 'Level 5 after 6 reviews in 31 days',
		xp: 20,
		at: '2026-11-28T09:14:00Z'
	},
	{
		id: 'e3',
		kind: 'WORD_MASTERED',
		title: 'Mastered “to put off”',
		detail: 'Level 5 after 7 reviews in 34 days',
		xp: 20,
		at: '2026-11-28T09:14:00Z'
	},
	{
		id: 'e4',
		kind: 'WORD_ADDED',
		title: 'Added 4 words',
		detail: 'From conversation “Job interview at a startup”',
		xp: 0,
		at: '2026-11-28T08:02:00Z'
	},
	{
		id: 'e5',
		kind: 'GAME_COMPLETED',
		title: 'Words typing completed',
		detail: 'Grade S · Medium · 100% accuracy',
		xp: 125,
		at: '2026-11-27T19:30:00Z'
	},
	{
		id: 'e6',
		kind: 'ACHIEVEMENT_UNLOCKED',
		title: 'Add 50 words this week',
		detail: 'Weekly achievement · 2026-W48',
		xp: 50,
		at: '2026-11-27T18:42:00Z'
	}
];

export const demoDueWords: DemoDueWord[] = [
	{
		id: 'w1',
		sourceWord: 'reluctant',
		translation: 'niechętny',
		masteryLevel: 1,
		correctCount: 2,
		incorrectCount: 4,
		lastReviewedAt: '2026-11-27T19:30:00Z',
		nextReviewAt: '2026-11-28T06:00:00Z'
	},
	{
		id: 'w2',
		sourceWord: 'to come across',
		translation: 'natknąć się',
		masteryLevel: 2,
		correctCount: 4,
		incorrectCount: 2,
		lastReviewedAt: '2026-11-25T10:00:00Z',
		nextReviewAt: '2026-11-28T10:00:00Z'
	},
	{
		id: 'w3',
		sourceWord: 'thorough',
		translation: 'dokładny, gruntowny',
		masteryLevel: 3,
		correctCount: 6,
		incorrectCount: 1,
		lastReviewedAt: '2026-11-21T08:00:00Z',
		nextReviewAt: '2026-11-28T08:00:00Z'
	},
	{
		id: 'w4',
		sourceWord: 'albeit',
		translation: 'aczkolwiek',
		masteryLevel: 0,
		correctCount: 0,
		incorrectCount: 3,
		lastReviewedAt: '2026-11-28T09:14:00Z',
		nextReviewAt: '2026-11-28T09:14:00Z'
	},
	{
		id: 'w5',
		sourceWord: 'to outweigh',
		translation: 'przeważać',
		masteryLevel: 4,
		correctCount: 8,
		incorrectCount: 1,
		lastReviewedAt: '2026-11-14T12:00:00Z',
		nextReviewAt: '2026-11-28T12:00:00Z'
	}
];

export const MASTERY_LEVEL_LABELS: Record<MasteryLevel, string> = {
	0: 'New',
	1: 'Seen',
	2: 'Learning',
	3: 'Familiar',
	4: 'Strong',
	5: 'Mastered'
};

/** Background token per mastery level — reuses the muted score scale from the theme. */
export const MASTERY_LEVEL_BG: Record<MasteryLevel, string> = {
	0: 'bg-line',
	1: 'bg-score-low',
	2: 'bg-score-low-medium',
	3: 'bg-score-medium',
	4: 'bg-score-high',
	5: 'bg-score-perfect'
};

/** Leitner intervals (days) matching the backend plan: level → next review in. */
export const MASTERY_INTERVAL_DAYS: Record<MasteryLevel, number> = {
	0: 0,
	1: 1,
	2: 3,
	3: 7,
	4: 14,
	5: 30
};

export interface DemoWordMastery {
	level: MasteryLevel;
	/** Whole days until the next review; 0 or less means due now. */
	dueInDays: number;
	accuracy: number | null;
}

/**
 * DEMO ONLY — the current API has no mastery yet, so a stable fake one is derived from the word id
 * to show how the recent-words cards would look with real mastery data.
 */
export function demoMasteryForWord(wordId: string): DemoWordMastery {
	const hash = [...wordId].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
	const level = (hash % 4) as MasteryLevel;
	const dueInDays = level === 0 ? 0 : (hash >> 3) % (MASTERY_INTERVAL_DAYS[level] + 1);
	const accuracy = level === 0 ? null : 45 + ((hash >> 5) % 50);

	return { level, dueInDays, accuracy };
}
