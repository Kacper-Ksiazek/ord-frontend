import { isAxiosError } from 'axios';

/** True when the explanations API has no row for this id (not a network or server failure). */
export function isExplanationNotFoundError(error: unknown): boolean {
	return isAxiosError(error) && error.response?.status === 404;
}
