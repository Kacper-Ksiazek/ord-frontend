import { isMobile, isTablet } from '$lib/utils/breakpoints.svelte';

class SidebarStore {
	/** Desktop rail: expanded (labels) vs collapsed (icons only). Persisted in localStorage. */
	isExpanded = $state(true);
	/** Mobile drawer visibility. Never persisted — the drawer always starts closed. */
	isMobileOpen = $state(false);

	/** Below Tailwind's `md` breakpoint the sidebar is an off-canvas drawer instead of a rail. */
	get isMobile(): boolean {
		return isMobile.current;
	}

	/** Whether sidebar items render their text labels (always in the mobile drawer; icon-only rail on tablet). */
	get showsLabels(): boolean {
		if (this.isMobile) {
			return true;
		}

		return this.isExpanded && !isTablet.current;
	}

	toggleExpanded() {
		this.isExpanded = !this.isExpanded;
	}

	openMobile() {
		this.isMobileOpen = true;
	}

	closeMobile() {
		this.isMobileOpen = false;
	}
}

export const sidebarStore = new SidebarStore();
