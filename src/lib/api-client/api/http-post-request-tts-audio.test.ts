import { vi, describe, it, expect, beforeEach } from 'vitest';
import { httpPostRequestTtsAudio } from '$lib/api-client/api/http-post-request-tts-audio';

vi.mock('$lib/api-client/axios', () => ({
	api: {
		post: vi.fn()
	}
}));

describe('httpPostRequestTtsAudio', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('returns blob on success', async () => {
		const blob = new Blob(['audio'], { type: 'audio/mpeg' });
		const { api } = await import('$lib/api-client/axios');
		vi.mocked(api.post).mockResolvedValue({ data: blob });

		const result = await httpPostRequestTtsAudio({ text: 'Hello' });

		expect(result).toBe(blob);
		expect(api.post).toHaveBeenCalledWith(
			'/api/v1/tts/speak',
			{ text: 'Hello' },
			{ responseType: 'blob', signal: undefined }
		);
	});

	it('includes language in request body when provided', async () => {
		const blob = new Blob(['audio'], { type: 'audio/mpeg' });
		const { api } = await import('$lib/api-client/axios');
		vi.mocked(api.post).mockResolvedValue({ data: blob });

		await httpPostRequestTtsAudio({ text: 'Hallo', language: 'GERMAN' });

		expect(api.post).toHaveBeenCalledWith(
			'/api/v1/tts/speak',
			{ text: 'Hallo', language: 'GERMAN' },
			{ responseType: 'blob', signal: undefined }
		);
	});

	it('passes the error on', async () => {
		const error = new Error('Request failed with status code 502');
		const { api } = await import('$lib/api-client/axios');
		vi.mocked(api.post).mockRejectedValue(error);

		await expect(httpPostRequestTtsAudio({ text: 'Hello' })).rejects.toBe(error);
	});

	it('passes abort signal to axios', async () => {
		const blob = new Blob(['audio'], { type: 'audio/mpeg' });
		const { api } = await import('$lib/api-client/axios');
		vi.mocked(api.post).mockResolvedValue({ data: blob });
		const controller = new AbortController();

		await httpPostRequestTtsAudio({ text: 'Hello', signal: controller.signal });

		expect(api.post).toHaveBeenCalledWith(
			'/api/v1/tts/speak',
			{ text: 'Hello' },
			{ responseType: 'blob', signal: controller.signal }
		);
	});
});
