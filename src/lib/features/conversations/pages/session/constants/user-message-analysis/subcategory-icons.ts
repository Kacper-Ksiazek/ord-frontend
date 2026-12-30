import type { ConversationMessageSuggestionType } from '$conversations/types';
import { BookOpen, Layers } from 'lucide-svelte';

export const SUGGESTION_TYPE_ICONS_MAP: Record<ConversationMessageSuggestionType, LucideIcon> = {
	VOCABULARY: BookOpen,
	STRUCTURE: Layers
};
