/** The API refused to open a stream. */
export class SSEStreamError extends Error {
	constructor(readonly status: number) {
		super(`SSE connection failed with status ${status}`);
		this.name = 'SSEStreamError';
	}
}
