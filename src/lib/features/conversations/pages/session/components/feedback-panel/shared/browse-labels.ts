import * as m from '$lib/paraglide/messages.js';
import type {
	ConversationMessageMistake,
	ConversationMessageStrength,
	ConversationMessageMistakeSeverity,
	ConversationMessageSuggestionType,
	PhraseType,
	TipRegister
} from '$conversations/types';

type Topic =
	| NonNullable<ConversationMessageMistake['errorType']>
	| NonNullable<ConversationMessageStrength['strengthType']>
	| ConversationMessageSuggestionType;

export const TOPIC_LABELS: Record<Topic, () => string> = {
	GRAMMAR: m['features.conversation.session.summary.browse.topics.grammar'],
	VOCABULARY: m['features.conversation.session.summary.browse.topics.vocabulary'],
	SPELLING: m['features.conversation.session.summary.browse.topics.spelling'],
	PUNCTUATION: m['features.conversation.session.summary.browse.topics.punctuation'],
	FLUENCY: m['features.conversation.session.summary.browse.topics.fluency'],
	PRAGMATICS: m['features.conversation.session.summary.browse.topics.pragmatics'],
	COMMUNICATION: m['features.conversation.session.summary.browse.topics.communication'],
	STRUCTURE: m['features.conversation.session.summary.browse.topics.structure']
};

export const SEVERITY_LABELS: Record<ConversationMessageMistakeSeverity, () => string> = {
	MINOR: m['features.conversation.session.summary.browse.severity.minor'],
	MODERATE: m['features.conversation.session.summary.browse.severity.moderate'],
	CRITICAL: m['features.conversation.session.summary.browse.severity.critical']
};

export const REGISTER_LABELS: Record<TipRegister, () => string> = {
	FORMAL: m['features.conversation.session.summary.browse.register.formal'],
	NEUTRAL: m['features.conversation.session.summary.browse.register.neutral'],
	COLLOQUIAL: m['features.conversation.session.summary.browse.register.colloquial']
};

export const PHRASE_TYPE_LABELS: Record<PhraseType, () => string> = {
	LITERAL: m['features.conversation.session.summary.browse.phrase_type.literal'],
	IDIOMATIC: m['features.conversation.session.summary.browse.phrase_type.idiomatic']
};
