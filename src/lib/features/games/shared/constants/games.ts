import type { GameType } from '$games/types';
import { Grid3x3, Keyboard, PenLine } from 'lucide-svelte';
import * as m from '$lib/paraglide/messages.js';

export const CHALLENGES_PATH = '/challenges';

interface GameInfo {
	path: string;
	icon: LucideIcon;
	title: () => string;
	description: () => string;
}

export const GAMES: Record<GameType, GameInfo> = {
	WORDS_TYPING: {
		path: `${CHALLENGES_PATH}/words-typing`,
		icon: Keyboard,
		title: m['features.games.words-typing.title'],
		description: m['features.games.words-typing.description']
	},
	SENTENCES_WRITING: {
		path: `${CHALLENGES_PATH}/sentences-writing`,
		icon: PenLine,
		title: m['features.games.sentences-writing.title'],
		description: m['features.games.sentences-writing.description']
	},
	CROSSWORD: {
		path: `${CHALLENGES_PATH}/crossword`,
		icon: Grid3x3,
		title: m['features.games.crossword.title'],
		description: m['features.games.crossword.description']
	}
};
