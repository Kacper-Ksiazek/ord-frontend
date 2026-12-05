import { animate, inView, stagger } from 'motion';
import type { Attachment } from 'svelte/attachments';

export type ScrollRevealOptions = {
	/** Seconds before the first item starts once the block scrolls into view. */
	startDelay?: number;
	/** Seconds between consecutive `[data-reveal]` items. */
	interval?: number;
	duration?: number;
	/** Starting vertical offset in px. */
	y?: number;
	/** Share of the block (0–1) that must be visible before it reveals. */
	amount?: number;
};

const REVEAL_ITEM_SELECTOR = '[data-reveal]';
const REVEAL_BAR_SELECTOR = '[data-reveal-bar]';

const DEFAULTS = {
	startDelay: 0,
	interval: 0.07,
	duration: 0.6,
	y: 18,
	amount: 0.2
} as const;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * Reveals a block once, when it first scrolls into view.
 *
 * - `[data-reveal]` descendants fade/slide in with a stagger (or the block itself when there are none).
 * - `[data-reveal-bar]` descendants grow from the left (`scaleX` 0 → 1), for progress bars and meters.
 *
 * Does nothing under `prefers-reduced-motion: reduce`.
 */
export function scrollReveal(options: ScrollRevealOptions = {}): Attachment {
	const startDelay = options.startDelay ?? DEFAULTS.startDelay;
	const interval = options.interval ?? DEFAULTS.interval;
	const duration = options.duration ?? DEFAULTS.duration;
	const y = options.y ?? DEFAULTS.y;
	const amount = options.amount ?? DEFAULTS.amount;

	return (element) => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			return;
		}

		const items = Array.from(element.querySelectorAll<HTMLElement>(REVEAL_ITEM_SELECTOR));
		const targets = items.length > 0 ? items : [element as HTMLElement];
		const bars = Array.from(element.querySelectorAll<HTMLElement>(REVEAL_BAR_SELECTOR));

		for (const target of targets) {
			target.style.opacity = '0';
			target.style.transform = `translateY(${y}px)`;
		}

		for (const bar of bars) {
			bar.style.transformOrigin = 'left center';
			bar.style.transform = 'scaleX(0)';
		}

		const animations: { stop: () => void }[] = [];

		const stopObserving = inView(
			element,
			() => {
				animations.push(
					animate(
						targets,
						{ opacity: [0, 1], y: [y, 0], filter: ['blur(4px)', 'blur(0px)'] },
						{ duration, delay: stagger(interval, { startDelay }), ease: EASE_OUT }
					)
				);

				if (bars.length > 0) {
					animations.push(
						animate(
							bars,
							{ scaleX: [0, 1] },
							{
								duration: duration * 1.6,
								delay: stagger(interval, { startDelay: startDelay + duration * 0.4 }),
								ease: EASE_OUT
							}
						)
					);
				}

				stopObserving();
			},
			{ amount }
		);

		return () => {
			stopObserving();
			animations.forEach((animation) => animation.stop());
		};
	};
}
