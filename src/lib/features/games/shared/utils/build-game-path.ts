import type { GameDifficulty, GameType } from '$games/types';
import { GAMES } from '../constants/games';

export function buildGamePath(type: GameType, difficulty: GameDifficulty): string {
	return `${GAMES[type].path}?${new URLSearchParams({ difficulty })}`;
}
