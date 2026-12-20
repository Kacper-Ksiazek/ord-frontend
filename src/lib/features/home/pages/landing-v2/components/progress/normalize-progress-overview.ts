import type { ProgressOverview } from '$home/types';

export interface AchievementView {
	code: string;
	period: 'DAY' | 'WEEK';
	progress: number;
	target: number;
	xpBonus: number;
	unlockedAt: string | null;
}

/** `ProgressOverview` with every optional field resolved, so components can render it directly. */
export interface ProgressOverviewView {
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
		lastDays: { date: string; xp: number }[];
	};
	mastery: {
		/** Index = mastery level 0..5. */
		distribution: number[];
		dueToday: number;
		masteredTotal: number;
		masteredThisWeek: number;
	};
	achievements: AchievementView[];
}

export function normalizeProgressOverview(overview: ProgressOverview): ProgressOverviewView {
	const { xp, streak, mastery } = overview;

	return {
		xp: {
			total: xp?.total ?? 0,
			today: xp?.today ?? 0,
			level: xp?.level ?? 1,
			xpIntoLevel: xp?.xpIntoLevel ?? 0,
			xpForNextLevel: Math.max(xp?.xpForNextLevel ?? 1, 1)
		},
		streak: {
			current: streak?.current ?? 0,
			longest: streak?.longest ?? 0,
			activeToday: streak?.activeToday ?? false,
			lastDays: (streak?.lastDays ?? []).map((day) => ({ date: day.date ?? '', xp: day.xp ?? 0 }))
		},
		mastery: {
			distribution: Array.from({ length: 6 }, (_, level) => mastery?.distribution?.[level] ?? 0),
			dueToday: mastery?.dueToday ?? 0,
			masteredTotal: mastery?.masteredTotal ?? 0,
			masteredThisWeek: mastery?.masteredThisWeek ?? 0
		},
		achievements: (overview.achievements ?? []).map((achievement) => ({
			code: achievement.code ?? '',
			period: achievement.period === 'WEEK' ? 'WEEK' : 'DAY',
			progress: achievement.progress ?? 0,
			target: Math.max(achievement.target ?? 1, 1),
			xpBonus: achievement.xpBonus ?? 0,
			unlockedAt: achievement.unlockedAt ?? null
		}))
	};
}
