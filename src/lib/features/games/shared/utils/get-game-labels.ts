import type { GameDifficulty, GameGrade } from '$games/types';
import type { PillTone } from '$lib/components/data-display';
import * as m from '$lib/paraglide/messages.js';

export function getGameDifficultyLabel(difficulty: GameDifficulty): string {
	const labels: Record<GameDifficulty, () => string> = {
		EASY: m['features.games.shared.difficulty.EASY'],
		MEDIUM: m['features.games.shared.difficulty.MEDIUM'],
		HARD: m['features.games.shared.difficulty.HARD']
	};

	return labels[difficulty]();
}

export function getGameGradeLabel(grade: GameGrade): string {
	const labels: Record<GameGrade, () => string> = {
		S: m['features.games.shared.grade.S'],
		A: m['features.games.shared.grade.A'],
		B: m['features.games.shared.grade.B'],
		C: m['features.games.shared.grade.C'],
		D: m['features.games.shared.grade.D'],
		NA: m['features.games.shared.grade.NA']
	};

	return labels[grade]();
}

export const GAME_GRADE_TONES: Record<GameGrade, PillTone> = {
	S: 'score-perfect',
	A: 'score-high',
	B: 'score-medium',
	C: 'score-low-medium',
	D: 'score-low',
	NA: 'neutral'
};
