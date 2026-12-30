export const E2E_TEST_IDS = {
	landingV2: {
		page: 'landing-v2-page',
		recentWordsSection: 'landing-v2-recent-words-section',
		recentWordsEmpty: 'landing-v2-recent-words-empty',
		recentWordsSkeleton: 'landing-v2-recent-words-skeleton',
		recentWordCard: (id: string) => `landing-v2-recent-word-card-${id}`,
		recentWordExplain: (id: string) => `landing-v2-recent-word-explain-${id}`,
		quickActions: 'landing-v2-quick-actions',
		actionNewConversation: 'landing-v2-action-new-conversation',
		actionAddWords: 'landing-v2-action-add-words',
		actionWordsList: 'landing-v2-action-words-list',
		actionGames: 'landing-v2-action-games',
		progress: {
			section: 'landing-v2-progress-section',
			overview: 'landing-v2-progress-overview',
			overviewError: 'landing-v2-progress-overview-error',
			mastery: 'landing-v2-progress-mastery',
			goals: 'landing-v2-progress-goals',
			activity: 'landing-v2-progress-activity'
		}
	}
};
