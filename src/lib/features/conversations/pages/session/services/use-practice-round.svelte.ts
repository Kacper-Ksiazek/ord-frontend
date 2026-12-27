import { isAxiosError } from 'axios';
import {
	createCheckConversationRoundAnswerMutation,
	createFinishConversationRoundMutation,
	createStartConversationRoundMutation
} from '$conversations/api-client';
import { getConversationContext } from '../contexts/conversation-context.svelte';
import { getMessagesContext } from '../contexts/messages-context.svelte';
import { getPracticeContext } from '../contexts/practice-context.svelte';
import {
	countReadyCards,
	createRound,
	formatRoundDuration,
	goToNextCard,
	recordResult
} from '../utils/practice-round';

/** Why there is no round to show: the start failed or the API no longer knows the game. */
export type PracticeNotice = 'start-failed' | 'round-expired';

export type FailedAction = 'check' | 'show-answer';

export type PracticeRoundFlow = ReturnType<typeof usePracticeRound>;

const hasStatus = (error: unknown, status: number) =>
	isAxiosError(error) && error.response?.status === status;

/** Runs one practice round against the API; the progress itself lives in the practice context. */
export function usePracticeRound() {
	const conversation = getConversationContext();
	const messagesContext = getMessagesContext();
	const practice = getPracticeContext();

	const { mutateAsync: startRound } = createStartConversationRoundMutation();
	const { mutateAsync: checkRoundAnswer } = createCheckConversationRoundAnswerMutation();
	const { mutateAsync: finishRound } = createFinishConversationRoundMutation();

	let isStarting = $state(false);
	let isChecking = $state(false);
	let isFinishing = $state(false);
	/** The request to repeat after an error; both buttons on a card send one. */
	let failedAction = $state<FailedAction | null>(null);
	let notice = $state<PracticeNotice | null>(null);

	/** Changes when a message, its analysis or its tips arrive. */
	const material = $derived(
		messagesContext.messages
			.map((message) => {
				const isReviewed = message.sender === 'USER' ? message.analysis : message.learningTips;

				return isReviewed ? 'reviewed' : 'new';
			})
			.join()
	);
	/** The API found too few cards in this material, so the same material is not offered again. */
	let rejectedMaterial = $state<string | null>(null);

	const readyCount = $derived(
		material === rejectedMaterial
			? 0
			: countReadyCards(messagesContext.messages, practice.completedCards)
	);

	async function start() {
		if (isStarting || !practice.isRestored) return;

		const requestedMaterial = material;

		isStarting = true;
		notice = null;

		try {
			const started = await startRound({
				conversationId: conversation.id,
				completedCardKeys: practice.completedCards.map(({ key }) => key),
				missedCardKeys: $state.snapshot(practice.missedCardKeys)
			});

			failedAction = null;
			practice.round = createRound(started, Date.now());
		} catch (error) {
			console.error('Failed to start a practice round:', error);
			if (hasStatus(error, 400)) rejectedMaterial = requestedMaterial;
			else notice = 'start-failed';
		} finally {
			isStarting = false;
		}
	}

	/** A blank answer asks for the correct one. */
	async function submit(answer: string) {
		const { round } = practice;
		const card = round?.cards[round.currentIndex];

		if (!round || !card || isChecking) return;

		isChecking = true;
		failedAction = null;

		try {
			const checked = await checkRoundAnswer({ gameId: round.gameId, cardId: card.id, answer });

			recordResult(practice, { ...checked, cardId: card.id, answer }, messagesContext.messages);
		} catch (error) {
			console.error('Failed to check a practice answer:', error);

			if (hasStatus(error, 404)) {
				practice.round = null;
				notice = 'round-expired';
			} else {
				failedAction = answer ? 'check' : 'show-answer';
			}
		} finally {
			isChecking = false;
		}
	}

	async function finish() {
		const { round } = practice;

		if (!round || round.isFinished || isFinishing) return;

		isFinishing = true;

		try {
			await finishRound({
				gameId: round.gameId,
				duration: formatRoundDuration(Date.now() - round.startedAt)
			});
			round.isFinished = true;
		} catch (error) {
			console.error('Failed to finish a practice round:', error);
			/** The API forgets a game once it is finished, so there is nothing left to send. */
			if (hasStatus(error, 404)) round.isFinished = true;
		} finally {
			isFinishing = false;
		}
	}

	return {
		get round() {
			return practice.round;
		},
		get readyCount() {
			return readyCount;
		},
		get notice() {
			return notice;
		},
		get isRestored() {
			return practice.isRestored;
		},
		get isStarting() {
			return isStarting;
		},
		get isChecking() {
			return isChecking;
		},
		get failedAction() {
			return failedAction;
		},
		get isFinishing() {
			return isFinishing;
		},
		start,
		submit,
		finish,
		next() {
			if (!practice.round) return;

			goToNextCard(practice.round);
			if (practice.round.currentIndex === practice.round.cards.length) void finish();
		},
		close() {
			practice.round = null;
		}
	};
}
