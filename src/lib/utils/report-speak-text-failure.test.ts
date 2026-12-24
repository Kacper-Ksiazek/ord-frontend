import { describe, expect, it, vi, beforeEach } from 'vitest';
import { SpeakTextCanceledError } from '$lib/utils/speak-text';

const { toastError } = vi.hoisted(() => ({
	toastError: vi.fn()
}));

vi.mock('$lib/components/utils/toast', () => ({
	toast: { error: toastError }
}));

import { reportSpeakTextFailure, speakTextErrorMessage } from './report-speak-text-failure';

describe('speakTextErrorMessage', () => {
	it('returns null for canceled playback', () => {
		expect(speakTextErrorMessage(new SpeakTextCanceledError())).toBeNull();
	});

	it('maps generic playback failures to the localized fallback', () => {
		expect(speakTextErrorMessage(new Error('Playback failed'))).toMatch(/play audio/i);
	});

	it('surfaces explicit API error text', () => {
		expect(speakTextErrorMessage(new Error('TTS failed (502)'))).toBe('TTS failed (502)');
	});
});

describe('reportSpeakTextFailure', () => {
	beforeEach(() => {
		toastError.mockClear();
	});

	it('shows a toast and inline message when playback fails', () => {
		const showInlineError = vi.fn();

		reportSpeakTextFailure(new Error('TTS failed (502)'), showInlineError);

		expect(toastError).toHaveBeenCalledWith('TTS failed (502)');
		expect(showInlineError).toHaveBeenCalledWith('TTS failed (502)');
	});

	it('does nothing when the request was canceled', () => {
		const showInlineError = vi.fn();

		reportSpeakTextFailure(new SpeakTextCanceledError(), showInlineError);

		expect(toastError).not.toHaveBeenCalled();
		expect(showInlineError).not.toHaveBeenCalled();
	});
});
