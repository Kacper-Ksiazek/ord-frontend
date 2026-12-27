<script lang="ts">
	import type { CrosswordCell } from '../../../utils/build-crossword-layout';
	import type { CrosswordArrow, CrosswordState } from '../../../state/crossword-state.svelte';
	import { cn } from '$lib/utils/cn';
	import { getTypedCharacters, type TypedInputEvent } from '../../../utils/get-typed-characters';

	interface Props {
		crossword: CrosswordState;
		cell: CrosswordCell;
		/** Where the cell is; the letter itself is the value of the field. */
		label: string;
		/** This is the cell that is being typed in. */
		isActive: boolean;
		number?: number | null;
		isCircled?: boolean;
		class?: string;
		onSelect: () => void;
		dataTestId: string;
	}

	let {
		crossword,
		cell,
		label,
		isActive,
		number = null,
		isCircled = false,
		class: className = '',
		onSelect,
		dataTestId
	}: Props = $props();

	let inputEl: HTMLInputElement | undefined = $state();
	let wasFocusedBeforePress = false;

	const letter = $derived(crossword.getLetter(cell));
	const isInActiveWord = $derived(crossword.activeWord.cells.includes(cell));

	$effect(() => {
		if (!isActive || !crossword.hasFocus || !inputEl) return;

		inputEl.focus({ preventScroll: true });
		inputEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	});

	function handleFocus() {
		// Also reached without a press, e.g. by a screen reader.
		if (!isActive) onSelect();

		crossword.hasFocus = true;
	}

	function handleFocusOut() {
		// Moving to the next cell focuses it before this runs, and then the crossword still has focus.
		if (isActive) crossword.hasFocus = false;
	}

	function handleInput(event: TypedInputEvent & { currentTarget: HTMLInputElement }) {
		const input = event.currentTarget;
		const characters = getTypedCharacters(event, input.value);

		if (characters === null) return;

		if (characters === 'BACKSPACE') crossword.backspace();
		else if (isActive) characters.forEach((character) => crossword.type(character));

		// The field shows the state, also when the character was refused or the state did not change.
		input.value = crossword.getLetter(cell);
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;

		const isHandled = handleKey(event.key, event.shiftKey);

		if (isHandled) event.preventDefault();
	}

	function handleKey(key: string, isShift: boolean): boolean {
		switch (key) {
			case 'ArrowLeft':
			case 'ArrowRight':
			case 'ArrowUp':
			case 'ArrowDown':
				crossword.move(key satisfies CrosswordArrow);

				return true;
			case 'Backspace':
				crossword.backspace();

				return true;
			case 'Delete':
				crossword.clear();

				return true;
			case 'Home':
				crossword.moveToWordStart();

				return true;
			case 'End':
				crossword.moveToWordEnd();

				return true;
			case ' ':
				// The space of "go through" is typed; anywhere else a space has no other meaning.
				if (cell.given === ' ') crossword.type(' ');
				else crossword.toggleDirection();

				return true;
			case 'Tab':
			case 'Enter':
				return isShift ? crossword.selectPreviousWord() : crossword.selectNextWord();
			default:
				return false;
		}
	}
</script>

<div
	class={cn(
		'relative size-9 shrink-0 border border-ink-subtle bg-surface text-ink',
		cell.given && 'bg-canvas text-ink-body',
		isInActiveWord && 'bg-line',
		isActive &&
			'z-10 outline-1 -outline-offset-1 outline-ink-muted focus-within:outline-3 focus-within:-outline-offset-2 focus-within:outline-ink',
		className
	)}
>
	{#if isCircled}
		<span
			class="pointer-events-none absolute inset-0.5 rounded-full border border-ink-muted"
			aria-hidden="true"
		></span>
	{/if}
	{#if number !== null}
		<span
			class="pointer-events-none absolute top-px left-px rounded-full bg-inherit px-px text-[10px] leading-none text-ink-body tabular-nums"
			aria-hidden="true">{number}</span
		>
	{/if}
	{#if letter === ' '}
		<span
			class="pointer-events-none absolute inset-0 flex items-center justify-center text-ink-body"
			aria-hidden="true">␣</span
		>
	{/if}

	<!-- Not `readonly` when given: that would close the on-screen keyboard. The state refuses changes. -->
	<input
		bind:this={inputEl}
		type="text"
		value={letter}
		tabindex={isActive ? 0 : -1}
		autocomplete="off"
		autocorrect="off"
		autocapitalize="none"
		spellcheck="false"
		enterkeyhint="next"
		aria-label={label}
		class={cn(
			'absolute inset-0 size-full scroll-mx-12 border-0 bg-transparent p-0 text-center text-base caret-transparent outline-none',
			'scroll-mt-[calc(var(--covered-top,0px)+4rem)] scroll-mb-[calc(var(--covered-bottom,0px)+var(--current-clue-height,0px)+1.25rem)]',
			'pointer-fine:md:scroll-mt-[calc(var(--current-clue-height,0px)+1.25rem)] pointer-fine:md:scroll-mb-3',
			cell.given ? 'font-normal' : 'font-semibold'
		)}
		onpointerdown={() => (wasFocusedBeforePress = document.activeElement === inputEl)}
		onclick={() => {
			if (wasFocusedBeforePress) crossword.toggleDirection();
		}}
		onfocus={handleFocus}
		onfocusout={handleFocusOut}
		oninput={handleInput}
		onkeydown={handleKeydown}
		data-testid={dataTestId}
	/>
</div>
