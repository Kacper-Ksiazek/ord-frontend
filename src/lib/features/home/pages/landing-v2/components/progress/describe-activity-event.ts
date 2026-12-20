import * as m from '$lib/paraglide/messages.js';
import type { ActivityEvent } from '$home/types';

export interface ActivityEventView {
	title: string;
	detail: string;
}

const GAME_TITLES: Record<string, () => string> = {
	WORDS_TYPING: m['features.home.landing-v2.progress.activity.game_words_typing'],
	CROSSWORD: m['features.home.landing-v2.progress.activity.game_crossword'],
	SENTENCES_WRITING: m['features.home.landing-v2.progress.activity.game_sentences_writing']
};

const DIFFICULTIES: Record<string, () => string> = {
	EASY: m['features.home.landing-v2.progress.activity.difficulty_easy'],
	MEDIUM: m['features.home.landing-v2.progress.activity.difficulty_medium'],
	HARD: m['features.home.landing-v2.progress.activity.difficulty_hard']
};

export const ACHIEVEMENT_TITLES: Record<string, () => string> = {
	WORDS_ADDED_DAILY_10: m['features.home.landing-v2.progress.achievements.words_added_daily_10'],
	WORDS_MASTERED_DAILY_10:
		m['features.home.landing-v2.progress.achievements.words_mastered_daily_10'],
	WORDS_ADDED_WEEKLY_50: m['features.home.landing-v2.progress.achievements.words_added_weekly_50'],
	WORDS_MASTERED_WEEKLY_30:
		m['features.home.landing-v2.progress.achievements.words_mastered_weekly_30']
};

/** Falls back to the raw code so a goal added on the backend still renders. */
export function achievementTitle(code: string): string {
	return ACHIEVEMENT_TITLES[code]?.() ?? code;
}

const asString = (value: unknown) => (typeof value === 'string' ? value : '');
const asNumber = (value: unknown) => (typeof value === 'number' ? value : 0);

/** Event `metadata` is a free-form map whose shape depends on `kind` — read it defensively. */
export function describeActivityEvent(event: ActivityEvent): ActivityEventView {
	const metadata = event.metadata ?? {};

	switch (event.kind) {
		case 'GAME_COMPLETED': {
			const gameType = asString(metadata.gameType);
			const difficulty = asString(metadata.difficulty);

			return {
				title: m['features.home.landing-v2.progress.activity.game_completed']({
					game: GAME_TITLES[gameType]?.() ?? gameType
				}),
				detail: m['features.home.landing-v2.progress.activity.game_detail']({
					grade: asString(metadata.grade),
					difficulty: DIFFICULTIES[difficulty]?.() ?? difficulty
				})
			};
		}
		case 'WORD_MASTERED':
			return {
				title: m['features.home.landing-v2.progress.activity.word_mastered']({
					word: asString(metadata.sourceWord)
				}),
				detail: m['features.home.landing-v2.progress.activity.word_mastered_detail']({
					reviews: asNumber(metadata.reviews),
					days: asNumber(metadata.days)
				})
			};
		case 'WORD_ADDED': {
			const words = Array.isArray(metadata.words) ? metadata.words.map(asString) : [];

			return {
				title: m['features.home.landing-v2.progress.activity.words_added']({
					count: asNumber(metadata.count)
				}),
				detail: words.join(', ')
			};
		}
		case 'ACHIEVEMENT_UNLOCKED':
			return {
				title: achievementTitle(asString(metadata.code)),
				detail: m['features.home.landing-v2.progress.activity.achievement_detail']({
					period: asString(metadata.periodKey)
				})
			};
		default:
			return { title: '', detail: '' };
	}
}
