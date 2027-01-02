/** E2E test IDs for app-layouts — used in Svelte markup and Playwright page objects. */
export const E2E_TEST_IDS = {
	privateLayout: {
		mainContent: 'private-layout-main-content'
	},
	sidebar: {
		root: 'sidebar',
		toggle: 'sidebar-toggle',
		userEmail: 'sidebar-user-email',
		learningLanguageTrigger: 'sidebar-learning-language-trigger',
		learningLanguageMenu: 'sidebar-learning-language-menu',
		logout: 'sidebar-logout'
	}
} as const;
