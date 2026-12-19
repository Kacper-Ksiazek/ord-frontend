import {
	getChartDanger,
	getChartInfo,
	getChartInkMuted,
	getChartPositive,
	getChartPrimaryLine
} from '$lib/components/charts';
import type { IconCardVariant } from '../icon-card/icon-card.types';

type AccentVariant = Exclude<IconCardVariant, 'inactive' | 'primary' | 'neutral'>;

/** Accent variants resolve to design tokens (they follow the active theme). `purple` is deprecated: it maps to the neutral series. */
const ACTIVE_VARIANT_LINE: Record<AccentVariant, () => string> = {
	blue: getChartInfo,
	green: getChartPositive,
	red: getChartDanger,
	purple: getChartPrimaryLine
};

export function getLineColorForVariant(variant: IconCardVariant, isActive: boolean): string {
	if (!isActive || variant === 'inactive') {
		return getChartInkMuted();
	}
	if (variant === 'primary' || variant === 'neutral') {
		return getChartPrimaryLine();
	}

	return ACTIVE_VARIANT_LINE[variant]();
}
