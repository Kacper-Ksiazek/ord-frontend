import type { GetProgressEventsParams } from '$home/types';

/**
 * Progress is scoped by the API to the learning language saved on the user's server profile and the
 * endpoints take no language parameter, so the language is deliberately not part of these keys:
 * keying by the client-side selection would cache server-language data under another language.
 */
export const progressKeys = {
	all: ['home', 'progress'] as const,

	overview: () => [...progressKeys.all, 'overview'] as const,

	events: (params: GetProgressEventsParams) =>
		[...progressKeys.all, 'events', params.page ?? 0, params.perPage] as const
};
