/** Mock conversation payload for local highlight evidence (not production data). */

/* eslint-disable @typescript-eslint/no-restricted-imports -- Bun evidence scripts cannot resolve $conversations */
export {
	MOCK_INLINE_LAYOUT_CONVERSATION_ID as AUDIT_CONVERSATION_ID,
	MOCK_INLINE_LAYOUT_CONVERSATION as MOCK_AUDIT_CONVERSATION
} from '../../src/lib/features/conversations/testing/mock-inline-layout-conversation.ts';

export const MOCK_EVIDENCE_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'evidence-mock@ord.test',
	name: 'Evidence Mock',
	selectedLearningLanguage: 'ENGLISH'
} as const;
