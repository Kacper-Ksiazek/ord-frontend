export type StepValidationFn = () => boolean;

export interface StepConfig {
	/** Unique identifier for the step */
	id: string;
	/** Validation function that returns true if step is valid and can proceed */
	validate?: StepValidationFn;
	/** Custom header text to display instead of the default "Step X of Y" */
	header: string;
}

export interface MultiStepFormProps {
	/** Array of step configurations */
	steps: StepConfig[];
	/** Current active step index (0-based) */
	currentStep?: number;
	/** Callback when step changes */
	onStepChange?: (stepIndex: number) => void;
	/** Custom text for the button on the last step */
	finalStepButtonText?: string;
	/** Callback when the final step button is clicked */
	onFinalStepClick?: () => void;
	/** When true, disables navigation and the final step action (e.g. submit in flight). */
	finalStepPending?: boolean;
	/** Prefix for `data-testid` on stepper segments and navigation buttons */
	dataTestIdPrefix?: string;
	/** Heading level of the step title (`1` when the form is the page's main heading). */
	headingLevel?: 1 | 2;
	/**
	 * When false, the footer navigation is hidden on the last step: the step renders its own
	 * Previous / final action row. Default true.
	 */
	finalStepNavigationInFooter?: boolean;
	/** Identifying icon tile next to the step title (shown from `sm` up). */
	icon?: LucideIcon;
}
