import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameTimer } from './game-timer.svelte';

describe('GameTimer', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('should count seconds while running', () => {
		const timer = new GameTimer();

		timer.start();
		vi.advanceTimersByTime(65_000);

		expect(timer.elapsedSeconds).toBe(65);
		expect(timer.duration).toBe('00:01:05');
	});

	it('should leave out the time spent paused', () => {
		const timer = new GameTimer();

		timer.start();
		vi.advanceTimersByTime(10_000);
		timer.pause();
		vi.advanceTimersByTime(30_000);
		timer.start();
		vi.advanceTimersByTime(5_000);

		expect(timer.duration).toBe('00:00:15');
	});

	it('should not count twice when started twice', () => {
		const timer = new GameTimer();

		timer.start();
		vi.advanceTimersByTime(4_000);
		timer.start();
		vi.advanceTimersByTime(4_000);

		expect(timer.duration).toBe('00:00:08');
	});

	it('should stop and go back to zero on reset', () => {
		const timer = new GameTimer();

		timer.start();
		vi.advanceTimersByTime(4_000);
		timer.reset();
		vi.advanceTimersByTime(4_000);

		expect(timer.elapsedSeconds).toBe(0);
		expect(vi.getTimerCount()).toBe(0);
	});
});
