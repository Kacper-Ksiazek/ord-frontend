import { isAxiosError } from 'axios';
import type { CaptureSaveFieldKey } from './capture-fill-gaps.utils';

export type CaptureSaveRowFieldErrors = Partial<Record<CaptureSaveFieldKey, string>>;

const BATCH_FIELD_PATTERN = /^words\[(\d+)\]\.(sourceWord|translation|definition)$/;

function mapApiFieldToCaptureKey(apiField: string): CaptureSaveFieldKey | null {
	if (apiField.endsWith('sourceWord')) return 'word';
	if (apiField.endsWith('translation')) return 'translation';
	if (apiField.endsWith('definition')) return 'definition';

	return null;
}

/** Maps API batch validation errors (`words[1].translation`) to capture row field errors. */
export function parseCaptureWordsBatchApiErrors(
	error: unknown
): Record<number, CaptureSaveRowFieldErrors> {
	if (!isAxiosError(error)) return {};

	const data: unknown = error.response?.data;
	if (typeof data !== 'object' || data === null || !('errors' in data)) return {};

	const errors = data.errors;
	if (!Array.isArray(errors)) return {};

	const byRow: Record<number, CaptureSaveRowFieldErrors> = {};

	for (const entry of errors) {
		if (typeof entry !== 'object' || entry === null) continue;

		const fieldName = 'field' in entry && typeof entry.field === 'string' ? entry.field : null;
		const message =
			'errorMessage' in entry && typeof entry.errorMessage === 'string' ? entry.errorMessage : null;

		if (!fieldName || !message) continue;

		const match = BATCH_FIELD_PATTERN.exec(fieldName);
		if (!match) continue;

		const rowIndex = Number(match[1]);
		const captureField = mapApiFieldToCaptureKey(match[2]);
		if (!Number.isFinite(rowIndex) || !captureField) continue;

		byRow[rowIndex] ??= {};
		byRow[rowIndex][captureField] = message;
	}

	return byRow;
}
