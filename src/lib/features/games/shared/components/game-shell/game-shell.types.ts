import type {
	FinishedGame,
	FinishGameRequest,
	GameType,
	StartedGame,
	StartGameRequest
} from '$games/types';
import type { Snippet } from 'svelte';

export interface GamePlayContext<TGame, TAnswers> {
	/** The start response: `game.instruction` holds the questions. */
	game: TGame;
	/** Submits the answers. The shell adds the game id and the time, and shows loading and errors. */
	finish: (answers: TAnswers) => Promise<void>;
}

export interface GameShellProps<TGame extends StartedGame, TAnswers, TReviewed> {
	type: GameType;
	/** For a game that needs the whole page width, e.g. a board next to its clues */
	isWide?: boolean;
	/** `mutateAsync` of the game's start mutation */
	startGame: (body: StartGameRequest) => Promise<TGame>;
	/** `mutateAsync` of the game's finish mutation */
	finishGame: (body: FinishGameRequest<TAnswers>) => Promise<FinishedGame<TReviewed>>;
	/** The game itself. Stays mounted until the result, so local answers survive a failed finish. */
	play: Snippet<[GamePlayContext<TGame, TAnswers>]>;
	/** Reviewed answers, shown under the score. */
	review: Snippet<[TReviewed]>;
}
