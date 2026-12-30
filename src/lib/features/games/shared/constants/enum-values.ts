import type { GameDifficulty, GameType } from '$games/types';

/** Order of the games on the list. */
export const GAME_TYPES: GameType[] = ['WORDS_TYPING', 'SENTENCES_WRITING', 'CROSSWORD'] as const;

export const GAME_DIFFICULTIES: GameDifficulty[] = ['EASY', 'MEDIUM', 'HARD'] as const;

/** Easy needs the fewest saved words, so it is the most likely to start. */
export const DEFAULT_GAME_DIFFICULTY: GameDifficulty = 'EASY';
