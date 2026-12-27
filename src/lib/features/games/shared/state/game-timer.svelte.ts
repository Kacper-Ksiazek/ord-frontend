import { formatGameDuration } from '../utils/format-game-duration';

/** Counts play time only: it stands still while the API checks the answers. */
export class GameTimer {
	/** Whole seconds for display, refreshed every second while running. */
	elapsedSeconds = $state(0);

	#playedMs = 0;
	#runningSince: number | null = null;
	#interval: ReturnType<typeof setInterval> | undefined;

	/** Elapsed time in the format the API expects. */
	get duration(): string {
		return formatGameDuration(this.#elapsedMs() / 1000);
	}

	start() {
		if (this.#runningSince !== null) return;

		this.#runningSince = Date.now();
		this.#interval = setInterval(() => this.#refresh(), 1000);
	}

	pause() {
		this.#playedMs = this.#elapsedMs();
		this.#runningSince = null;
		clearInterval(this.#interval);
		this.#refresh();
	}

	reset() {
		this.pause();
		this.#playedMs = 0;
		this.#refresh();
	}

	#elapsedMs(): number {
		return this.#playedMs + (this.#runningSince === null ? 0 : Date.now() - this.#runningSince);
	}

	#refresh() {
		this.elapsedSeconds = Math.floor(this.#elapsedMs() / 1000);
	}
}
