import type { FinishedGame, StartedGame, StartGameRequest } from '$games/types';
import { AxiosError, type AxiosResponse } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameSession } from './game-session.svelte';

const START: StartGameRequest = { difficulty: 'EASY', language: 'ENGLISH' };
const RESULT: FinishedGame<string[]> = {
	score: 450,
	maxScore: 600,
	grade: 'B',
	reviewedAnswers: []
};

function setup() {
	const api = {
		start: vi.fn(async (): Promise<StartedGame> => ({ gameId: 'game-1' })),
		finish: vi.fn(async () => RESULT),
		cancel: vi.fn(async () => {})
	};

	return { api, session: new GameSession<StartedGame, string[], string[]>(api) };
}

describe('GameSession', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	describe('start', () => {
		it('should move to playing and run the timer', async () => {
			const { session } = setup();

			await session.start(START);
			vi.advanceTimersByTime(3_000);

			expect(session.phase).toBe('PLAYING');
			expect(session.timer.elapsedSeconds).toBe(3);
		});

		it('should keep the error and allow a retry', async () => {
			const { api, session } = setup();
			const failure = new Error('AI is down');
			api.start.mockRejectedValueOnce(failure);

			await session.start(START);
			expect(session.phase).toBe('START_FAILED');
			expect(session.error).toBe(failure);

			await session.start(START);
			expect(session.phase).toBe('PLAYING');
			expect(session.error).toBeNull();
		});

		it('should cancel a game that arrives after the player left', async () => {
			const { api, session } = setup();

			const starting = session.start(START);
			session.close();
			await starting;

			expect(api.cancel).toHaveBeenCalledWith({ gameId: 'game-1', duration: '00:00:00' });
			expect(session.phase).not.toBe('PLAYING');
			expect(vi.getTimerCount()).toBe(0);
		});
	});

	describe('finish', () => {
		it('should send the answers with the played time and show the result', async () => {
			const { api, session } = setup();

			await session.start(START);
			vi.advanceTimersByTime(65_000);
			await session.finish(['cat']);

			expect(api.finish).toHaveBeenCalledWith({
				gameId: 'game-1',
				duration: '00:01:05',
				answers: ['cat']
			});
			expect(session.phase).toBe('FINISHED');
			expect(session.result).toBe(RESULT);
		});

		it('should send a double submit only once', async () => {
			const { api, session } = setup();

			await session.start(START);
			await Promise.all([session.finish([]), session.finish([])]);

			expect(api.finish).toHaveBeenCalledTimes(1);
		});

		it('should return to the same game when it fails, without counting the wait', async () => {
			const { api, session } = setup();
			api.finish.mockImplementationOnce(async () => {
				vi.advanceTimersByTime(20_000);
				throw new Error('timeout');
			});

			await session.start(START);
			vi.advanceTimersByTime(5_000);
			await session.finish([]);

			expect(session.phase).toBe('PLAYING');
			expect(session.game?.gameId).toBe('game-1');
			expect(session.error).toBeInstanceOf(Error);

			vi.advanceTimersByTime(1_000);
			expect(session.timer.duration).toBe('00:00:06');
		});

		it('should not offer to continue a game the API no longer has', async () => {
			const { api, session } = setup();
			api.finish.mockRejectedValueOnce(
				new AxiosError('failed', undefined, undefined, undefined, { status: 404 } as AxiosResponse)
			);

			await session.start(START);
			await session.finish([]);

			expect(session.phase).toBe('GONE');
			expect(session.hasUnsavedProgress).toBe(false);
		});
	});

	describe('leave', () => {
		it('should cancel the running game with the played time', async () => {
			const { api, session } = setup();

			await session.start(START);
			vi.advanceTimersByTime(12_000);
			expect(session.hasUnsavedProgress).toBe(true);
			session.leave();

			expect(api.cancel).toHaveBeenCalledWith({ gameId: 'game-1', duration: '00:00:12' });
			expect(session.hasUnsavedProgress).toBe(false);
		});

		it('should ask before leaving a check in progress, and let it count', async () => {
			const { api, session } = setup();

			await session.start(START);
			const finishing = session.finish(['cat']);
			expect(session.hasUnsavedProgress).toBe(true);
			session.leave();
			await finishing;

			expect(api.cancel).not.toHaveBeenCalled();
		});

		it('should cancel the game when the check fails after the player left', async () => {
			const { api, session } = setup();
			api.finish.mockRejectedValueOnce(new Error('timeout'));

			await session.start(START);
			const finishing = session.finish(['cat']);
			session.leave();
			await finishing;

			expect(api.cancel).toHaveBeenCalledTimes(1);
			expect(vi.getTimerCount()).toBe(0);
		});

		it('should not cancel a finished game', async () => {
			const { api, session } = setup();

			await session.start(START);
			await session.finish([]);
			session.leave();

			expect(api.cancel).not.toHaveBeenCalled();
		});
	});

	it('should start clean when playing again', async () => {
		const { api, session } = setup();

		await session.start(START);
		vi.advanceTimersByTime(9_000);
		await session.finish([]);
		api.start.mockResolvedValueOnce({ gameId: 'game-2' });
		await session.start(START);

		expect(session.game?.gameId).toBe('game-2');
		expect(session.result).toBeNull();
		expect(session.timer.elapsedSeconds).toBe(0);
	});
});
