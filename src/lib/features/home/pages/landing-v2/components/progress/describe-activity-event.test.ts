import { describe, expect, it } from 'vitest';
import { overwriteGetLocale } from '$lib/paraglide/runtime';
import type { ActivityEvent } from '$home/types';
import { describeActivityEvent } from './describe-activity-event';

overwriteGetLocale(() => 'en');

const describeGame = (metadata: Record<string, unknown>) =>
	describeActivityEvent({ kind: 'GAME_COMPLETED', metadata } as ActivityEvent);

describe('describeActivityEvent for games', () => {
	it('should show the grade and difficulty of a graded game', () => {
		expect(describeGame({ gameType: 'CROSSWORD', grade: 'A', difficulty: 'EASY' })).toEqual({
			title: 'Crossword completed',
			detail: 'Grade A · Easy'
		});
	});

	it('should show a practice round without its grade', () => {
		const metadata = {
			gameType: 'CONVERSATION_ROUND',
			grade: 'B',
			difficulty: 'MEDIUM',
			accuracy: 0.8
		};

		expect(describeGame(metadata)).toEqual({
			title: 'Conversation practice completed',
			detail: '80% correct'
		});
		expect(describeGame({ ...metadata, accuracy: undefined }).detail).toBe('');
	});

	it.each([{ gameType: 'NEW_GAME' }, {}])(
		'should stay readable for an unknown game %j',
		(metadata) => expect(describeGame(metadata)).toEqual({ title: 'Game completed', detail: '' })
	);
});
