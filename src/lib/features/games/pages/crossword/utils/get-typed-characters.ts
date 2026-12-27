/** A lone accent (´ ` ^ ~ ¨ ' "): the first half of a dead-key combination. */
const LONE_ACCENT = /^[\p{Mark}\p{Modifier_Symbol}~'"]$/u;

/** The parts of an `InputEvent` that matter here; a plain `Event` (autofill) has none of them. */
export interface TypedInputEvent {
	data?: string | null;
	inputType?: string;
	isComposing?: boolean;
}

/**
 * What an `input` event of a one-letter field means.
 *
 * Reads the event and not only the field, because the field may already hold a letter. On-screen
 * keyboards compose text and report the whole word so far, so then only its last character is new.
 *
 * @returns the typed characters, `BACKSPACE`, or `null` when there is nothing to do (yet)
 */
export function getTypedCharacters(
	event: TypedInputEvent,
	fieldValue: string
): string[] | 'BACKSPACE' | null {
	if (event.inputType === 'deleteContentBackward') return 'BACKSPACE';
	if (event.inputType?.startsWith('delete')) return null;

	const text = (event.data ?? fieldValue).normalize('NFC');

	if (event.isComposing && LONE_ACCENT.test(text)) return null;

	const characters = [...text];

	return event.isComposing ? characters.slice(-1) : characters;
}
