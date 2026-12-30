import { describe, expect, it } from 'vitest';
import { SSEStreamError } from '$lib/api-client/utils/sse-stream-error';
import { getExplainStreamErrorMessage } from './get-explain-stream-error-message';

describe('getExplainStreamErrorMessage', () => {
	it('uses the phrase hint only for validation status codes', () => {
		const validation = getExplainStreamErrorMessage(new SSEStreamError(400));

		expect(validation).toMatch(/phrase|learning language/i);
		expect(validation).not.toMatch(/status|500|Exception/i);
	});

	it('uses server-side copy for HTTP 5xx', () => {
		const server = getExplainStreamErrorMessage(new SSEStreamError(500));

		expect(server).toMatch(/try again in a moment/i);
		expect(server).not.toMatch(/phrase|learning language/i);
	});

	it('uses connection copy for network failures', () => {
		const network = getExplainStreamErrorMessage(new TypeError('Failed to fetch'));

		expect(network).toMatch(/connection|internet/i);
		expect(network).not.toMatch(/phrase|learning language/i);
	});
});
