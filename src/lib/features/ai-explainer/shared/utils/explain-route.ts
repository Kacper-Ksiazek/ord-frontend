const EXPLANATION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EXPLAIN_ROUTE_SEGMENT = /^\/explain\/([^/]+)\/?$/;

/** True when `id` matches the explanation ids used in `/explain/<id>`. */
export function isValidExplanationId(id: string): boolean {
	return EXPLANATION_ID.test(id);
}

const RESERVED_EXPLAIN_SEGMENTS = new Set(['history']);

/** The path segment after `/explain/`; `null` for `/explain`, history, and other paths. */
export function parseExplainPathSegment(pathname: string): string | null {
	const segment = EXPLAIN_ROUTE_SEGMENT.exec(pathname)?.[1];

	if (!segment || RESERVED_EXPLAIN_SEGMENTS.has(segment)) {
		return null;
	}

	return segment;
}

/** The explanation id in `/explain/<id>`; `null` for `/explain` and every other path. */
export function parseExplainRouteId(pathname: string): string | null {
	const segment = parseExplainPathSegment(pathname);

	return segment && isValidExplanationId(segment) ? segment : null;
}

export function explainRoute(explanationId: string): string {
	return `/explain/${explanationId}`;
}
