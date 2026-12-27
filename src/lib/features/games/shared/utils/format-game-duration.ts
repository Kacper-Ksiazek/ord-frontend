const MAX_SECONDS = 99 * 3600 + 59 * 60 + 59;

/** `hh:mm:ss`, the only `duration` the API accepts (`^\d{2}:\d{2}:\d{2}$`), so it caps at 99:59:59. */
export function formatGameDuration(seconds: number): string {
	const total = Math.min(MAX_SECONDS, Math.max(0, Math.floor(seconds)));

	return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60]
		.map((part) => part.toString().padStart(2, '0'))
		.join(':');
}
