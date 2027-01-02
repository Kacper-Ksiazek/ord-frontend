import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MeResponse } from '$auth/types/api/responses';
import { putSelectedLearningLanguageWithTimeout } from './put-selected-learning-language-with-timeout';

const { httpPutUpdateSelectedLearningLanguage } = vi.hoisted(() => ({
	httpPutUpdateSelectedLearningLanguage: vi.fn()
}));

vi.mock('../api/http-put-update-selected-learning-language', () => ({
	httpPutUpdateSelectedLearningLanguage
}));

describe('putSelectedLearningLanguageWithTimeout', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		httpPutUpdateSelectedLearningLanguage.mockReset();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('aborts a hung PUT after the timeout and throws the timeout message', async () => {
		httpPutUpdateSelectedLearningLanguage.mockImplementation(
			(_body, signal?: AbortSignal) =>
				new Promise<MeResponse>((_resolve, reject) => {
					if (signal?.aborted) {
						reject(new DOMException('Aborted', 'AbortError'));

						return;
					}

					signal?.addEventListener('abort', () => {
						reject(new DOMException('Aborted', 'AbortError'));
					});
				})
		);

		const pending = putSelectedLearningLanguageWithTimeout(
			{ selectedLearningLanguage: 'GERMAN' },
			{ timeoutMs: 10_000, timeoutMessage: 'timed out' }
		);

		const rejection = expect(pending).rejects.toThrow('timed out');

		await vi.advanceTimersByTimeAsync(10_000);
		await rejection;
		expect(httpPutUpdateSelectedLearningLanguage).toHaveBeenCalledTimes(1);
	});
});
