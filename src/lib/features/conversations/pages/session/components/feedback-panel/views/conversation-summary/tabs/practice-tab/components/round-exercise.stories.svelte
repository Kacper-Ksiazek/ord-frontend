<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn } from 'storybook/test';
	import type { PracticeResult } from '$conversations/pages/session/utils/practice-round';
	import type { ConversationRoundCard } from '$conversations/types';
	import RoundExercise from './round-exercise.svelte';

	const base = { id: 'card', key: 'card', phrase: null, hint: null };

	const fixMistake: ConversationRoundCard = {
		...base,
		type: 'FIX_MISTAKE',
		sentence: 'The weather were perfect all day.',
		phrase: 'The weather were'
	};
	const fillGap: ConversationRoundCard = {
		...base,
		type: 'FILL_GAP',
		sentence: 'A quiet hike is right ___.',
		hint: 'exactly the kind of thing I like'
	};
	const sayItBetter: ConversationRoundCard = {
		...base,
		type: 'SAY_IT_BETTER',
		sentence: 'I like mountains very much.'
	};
	const sameRule: ConversationRoundCard = {
		...base,
		type: 'SAME_RULE',
		sentence: 'Tell a friend what your holiday was like.',
		hint: 'Use “was” with one thing and “were” with many.'
	};

	const result = (partial: Partial<PracticeResult>): PracticeResult => ({
		cardId: 'card',
		score: 'CORRECT',
		correctAnswer: 'up my street',
		feedback: null,
		answer: 'up my street',
		...partial
	});

	const { Story } = defineMeta({
		title: 'Features/Conversations/Practice round exercise',
		component: RoundExercise,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			card: fixMistake,
			answer: 'The weather were',
			position: 1,
			total: 5,
			isChecking: false,
			failedAction: null,
			onSubmit: fn(),
			onNext: fn()
		},
		argTypes: {
			isChecking: { control: 'boolean' },
			failedAction: { control: 'inline-radio', options: [null, 'check', 'show-answer'] }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas, userEvent, args }) => {
		const field = canvas.getByRole('textbox', { name: 'Your answer' });

		// The learner's own words cannot be sent back unchanged.
		await expect(canvas.getByRole('button', { name: 'Check' })).toBeDisabled();

		await userEvent.clear(field);
		await userEvent.type(field, 'The weather was{Enter}');
		await expect(args.onSubmit).toHaveBeenCalledWith('The weather was');

		await userEvent.click(canvas.getByRole('button', { name: 'Show answer' }));
		await expect(args.onSubmit).toHaveBeenLastCalledWith('');
	}}
>
	{#snippet template(args)}
		<div class="max-w-md">
			<RoundExercise {...args} />
		</div>
	{/snippet}
</Story>

<Story name="Exercise types">
	{#snippet template({ onSubmit, onNext })}
		<!-- Side by side: a visual baseline only captures the first 720 px. -->
		<div class="grid grid-cols-2 items-start gap-10">
			<RoundExercise
				card={fixMistake}
				answer="The weather were"
				position={1}
				total={4}
				{onSubmit}
				{onNext}
			/>
			<RoundExercise card={fillGap} position={2} total={4} {onSubmit} {onNext} />
			<RoundExercise card={sayItBetter} position={3} total={4} {onSubmit} {onNext} />
			<RoundExercise card={sameRule} position={4} total={4} {onSubmit} {onNext} />
		</div>
	{/snippet}
</Story>

<Story name="States">
	{#snippet template({ onSubmit, onNext })}
		<div class="grid grid-cols-3 items-start gap-10">
			<RoundExercise
				card={fillGap}
				answer="up my street"
				position={2}
				total={5}
				isChecking
				{onSubmit}
				{onNext}
			/>
			<RoundExercise
				card={fillGap}
				answer="up my street"
				position={2}
				total={5}
				failedAction="check"
				{onSubmit}
				{onNext}
			/>
			<RoundExercise card={fillGap} result={result({})} position={2} total={5} {onSubmit} {onNext} />
			<RoundExercise
				card={fillGap}
				result={result({ score: 'HALF_CORRECT', answer: 'up my stret' })}
				position={2}
				total={5}
				{onSubmit}
				{onNext}
			/>
			<RoundExercise
				card={sayItBetter}
				result={result({
					score: 'INCORRECT',
					answer: 'I like mountains a lot.',
					correctAnswer: 'I’m really drawn to the mountains.',
					feedback: 'Good start. A stronger verb makes it sound natural.'
				})}
				position={5}
				total={5}
				{onSubmit}
				{onNext}
			/>
			<RoundExercise
				card={fixMistake}
				result={result({ score: 'INCORRECT', answer: '', correctAnswer: 'The weather was' })}
				position={1}
				total={5}
				{onSubmit}
				{onNext}
			/>
		</div>
	{/snippet}
</Story>
