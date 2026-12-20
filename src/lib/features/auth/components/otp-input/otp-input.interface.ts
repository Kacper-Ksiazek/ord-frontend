export interface OtpInputProps {
	value?: string;
	onchange?: (value: string) => void;
	oncomplete?: (value: string) => void;
	disabled?: boolean;
	error?: boolean;
	/** Id of the element describing the group (e.g. the login error). */
	ariaDescribedBy?: string;
}
