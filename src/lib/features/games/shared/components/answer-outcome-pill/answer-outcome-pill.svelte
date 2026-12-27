<!--
@component
How one typed word was scored. Shared, so the same outcome looks the same in every game.
-->
<script lang="ts">
	import type { ReviewedWordAnswer, WordAnswerScore } from '$games/types';
	import type { PillProps } from '$lib/components/data-display';
	import { Check, CircleSlash, EqualApproximately, X } from 'lucide-svelte';
	import { Pill } from '$lib/components/data-display';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		answer: Pick<ReviewedWordAnswer, 'userAnswer' | 'score'>;
	}

	let { answer }: Props = $props();

	const PILLS: Record<WordAnswerScore | 'NO_ANSWER', Pick<PillProps, 'tone' | 'icon'>> = {
		CORRECT: { tone: 'score-perfect', icon: Check },
		HALF_CORRECT: { tone: 'score-medium', icon: EqualApproximately },
		INCORRECT: { tone: 'score-low', icon: X },
		NO_ANSWER: { tone: 'neutral', icon: CircleSlash }
	};

	const outcome = $derived(answer.userAnswer?.trim() ? answer.score : 'NO_ANSWER');
</script>

<Pill {...PILLS[outcome]}>{m[`features.games.shared.outcome.${outcome}`]()}</Pill>
