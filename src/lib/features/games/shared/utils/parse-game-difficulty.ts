import type { GameDifficulty } from '$games/types';
import { DEFAULT_GAME_DIFFICULTY, GAME_DIFFICULTIES } from '../constants/enum-values';

/** Reads `?difficulty=`; a missing or unknown value falls back to the default. */
export function parseGameDifficulty(value: string | null): GameDifficulty {
	return GAME_DIFFICULTIES.find((difficulty) => difficulty === value) ?? DEFAULT_GAME_DIFFICULTY;
}
