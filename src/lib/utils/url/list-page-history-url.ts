/**
 * Builds the href passed to SvelteKit `replaceState` for list pages that sync filters to the URL.
 *
 * @param pathname - Current pathname (e.g. `/conversations`).
 * @param searchPart - Either empty or a string starting with `?` (e.g. `?search=foo`).
 */
export function buildListPageHistoryUrl(pathname: string, searchPart: string): string {
	return `${pathname}${searchPart}`;
}
