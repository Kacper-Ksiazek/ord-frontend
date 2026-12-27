import type {
	CancelGameRequest,
	FinishedGame,
	FinishGameRequest,
	StartedGame,
	StartGameRequest
} from '$games/types';
import { getGameErrorKind } from '../utils/get-game-error-kind';
import { GameTimer } from './game-timer.svelte';

export type GamePhase =
	/** The AI is generating the game. */
	| 'STARTING'
	| 'START_FAILED'
	| 'PLAYING'
	/** The API is checking the answers. */
	| 'FINISHING'
	/** The API no longer knows this game (already finished or cancelled elsewhere). */
	| 'GONE'
	| 'FINISHED';

export interface GameSessionApi<TGame extends StartedGame, TAnswers, TReviewed> {
	start: (body: StartGameRequest) => Promise<TGame>;
	finish: (body: FinishGameRequest<TAnswers>) => Promise<FinishedGame<TReviewed>>;
	cancel: (input: CancelGameRequest & { gameId: string }) => Promise<void>;
}

/** One visit to a game page: start, play, finish or leave, play again. */
export class GameSession<TGame extends StartedGame, TAnswers, TReviewed> {
	phase = $state<GamePhase>('STARTING');
	game = $state.raw<TGame | null>(null);
	result = $state.raw<FinishedGame<TReviewed> | null>(null);
	/** Why the last start or finish failed. */
	error = $state.raw<unknown>(null);

	readonly timer = new GameTimer();
	readonly #api: GameSessionApi<TGame, TAnswers, TReviewed>;
	#isClosed = false;

	constructor(api: GameSessionApi<TGame, TAnswers, TReviewed>) {
		this.#api = api;
	}

	/** Leaving now would lose answers, so it needs a confirmation. */
	get hasUnsavedProgress(): boolean {
		return (this.phase === 'PLAYING' || this.phase === 'FINISHING') && !this.#isClosed;
	}

	/** Starts the first game, retries a failed start, or starts another game after a result. */
	async start(body: StartGameRequest): Promise<void> {
		this.phase = 'STARTING';
		this.error = null;
		this.game = null;
		this.result = null;
		this.timer.reset();

		try {
			const game = await this.#api.start(body);

			// The player left while the AI was still working: do not leave an orphaned game behind.
			if (this.#isClosed) {
				this.#cancel(game.gameId);

				return;
			}

			this.game = game;
			this.phase = 'PLAYING';
			this.timer.start();
		} catch (error) {
			this.error = error;
			this.phase = 'START_FAILED';
		}
	}

	/** On failure the player is back in the game with the answers intact and can finish again. */
	async finish(answers: TAnswers): Promise<void> {
		if (this.phase !== 'PLAYING' || !this.game) return;

		this.timer.pause();
		this.phase = 'FINISHING';
		this.error = null;

		try {
			this.result = await this.#api.finish({
				gameId: this.game.gameId,
				duration: this.timer.duration,
				answers
			});
			this.phase = 'FINISHED';
		} catch (error) {
			this.error = error;

			if (getGameErrorKind(error) === 'GAME_NOT_FOUND') {
				this.phase = 'GONE';

				return;
			}

			this.phase = 'PLAYING';

			// The player left while the answers were being checked, so nobody will finish it again.
			if (this.#isClosed) this.#cancel(this.game.gameId);
			else this.timer.start();
		}
	}

	/**
	 * The player confirmed leaving: cancels the game without making them wait for the API. Answers that
	 * are already being checked are not cancelled, so they still count.
	 */
	leave() {
		const isPlaying = this.phase === 'PLAYING' && !this.#isClosed;

		this.close();

		if (isPlaying && this.game) this.#cancel(this.game.gameId);
	}

	/** The page is going away. */
	close() {
		this.#isClosed = true;
		this.timer.pause();
	}

	#cancel(gameId: string) {
		// Nothing for the player to act on when this fails; the axios interceptor reports it.
		this.#api.cancel({ gameId, duration: this.timer.duration }).catch(() => {});
	}
}
