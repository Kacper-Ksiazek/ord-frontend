/** DOM id of a tab button when `Tabs` gets an `idPrefix`. */
export function getTabId(idPrefix: string, tabId: string | number): string {
	return `${idPrefix}-tab-${tabId}`;
}

/** DOM id a consumer gives its `role="tabpanel"` element; the tab points at it via `aria-controls`. */
export function getTabPanelId(idPrefix: string, tabId: string | number): string {
	return `${idPrefix}-panel-${tabId}`;
}
