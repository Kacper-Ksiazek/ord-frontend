import type { GetProgressEventsParams } from '$home/types';

export const progressKeys = {
	all: ['home', 'progress'] as const,

	overview: (language: string) => [...progressKeys.all, 'overview', language] as const,

	events: (language: string, params: GetProgressEventsParams) =>
		[...progressKeys.all, 'events', language, params.page ?? 0, params.perPage] as const
};
