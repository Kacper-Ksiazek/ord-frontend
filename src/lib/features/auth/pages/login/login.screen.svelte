<script lang="ts">
	import { isAxiosError } from 'axios';
	import { ArrowRight, Loader2, Mail, ShieldCheck } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { browser } from '$app/env';
	import { afterNavigate, goto, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { createRequestOtpMutation, createVerifyOtpMutation } from '$auth/api-client/mutations';
	import { OtpInput } from '$auth/components';
	import { authStore } from '$auth/stores';
	import { E2E_TEST_IDS } from '$auth/testing/test-ids';
	import { getDevLoginEmail, getDevLoginOtp } from '$auth/utils/dev-login-email';
	import { introStagger } from '$lib/attachments';
	import { Button } from '$lib/components/buttons/button';
	import { Input } from '$lib/components/forms/input';
	import { OrdLogo } from '$lib/components/ord-logo';
	import { Alert } from '$lib/components/utils/alert';
	import { toast } from '$lib/components/utils/toast';
	import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
	import * as m from '$lib/paraglide/messages.js';
	import { getLocale } from '$lib/paraglide/runtime';
	import { AmbientBackground } from '$lib/components/utils/ambient-background';
	import { loginDeepLinkKey, parseLoginDeepLink } from './utils/parse-login-deep-link';

	/** DOM id for `aria-describedby`; separate from the e2e `data-testid`. */
	const errorId = 'login-error-message';
	const loginCopyIntro = introStagger({ startDelay: 0.28, interval: 0.08 });

	// Crossfade between steps: old step fades out, new one fades in after it.
	const prefersReducedMotion =
		browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const stepFadeOut = prefersReducedMotion ? 0 : 160;
	const stepFadeIn = prefersReducedMotion ? 0 : 220;
	const stepFadeDelay = prefersReducedMotion ? 0 : 160;

	let stepAreaEl: HTMLElement | undefined = $state();
	let heightFrom: number | null = null;
	let heightTo: number | null = null;

	// The area is vertically centered, so an instant height change would make everything jump.
	// Animate it from the leaving step's height to the entering step's height instead.
	function animateStepAreaHeight() {
		if (heightFrom === null || heightTo === null || !stepAreaEl) {
			return;
		}

		if (heightFrom !== heightTo && !prefersReducedMotion) {
			stepAreaEl.animate([{ height: `${heightFrom}px` }, { height: `${heightTo}px` }], {
				duration: 320,
				easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
			});
		}

		heightFrom = null;
		heightTo = null;
	}

	/** The node type Svelte passes to transition functions. */
	type TransitionNode = Parameters<typeof fade>[0];

	// Lift the leaving step out of flow so the incoming step doesn't shift while both overlap.
	function leaveAbsolute(node: TransitionNode, params: { duration: number }) {
		const el = node as HTMLElement;
		heightFrom = el.offsetHeight;
		el.style.position = 'absolute';
		el.style.inset = '0 0 auto 0';
		animateStepAreaHeight();

		return fade(el, params);
	}

	function enterFade(node: TransitionNode, params: { duration: number; delay: number }) {
		heightTo = (node as HTMLElement).offsetHeight;
		animateStepAreaHeight();

		return fade(node, params);
	}

	const initialDeepLink = parseLoginDeepLink(page.url.searchParams);

	let step = $state<'email' | 'otp'>(initialDeepLink.email ? 'otp' : 'email');
	let email = $state(initialDeepLink.email ?? getDevLoginEmail());
	let otpCode = $state(initialDeepLink.code ?? getDevLoginOtp());
	let error = $state<string | null>(null);
	let isVerifyingOtp = $state(initialDeepLink.email !== null && initialDeepLink.code !== null);
	let consumedDeepLinkKey: string | null = null;
	let deepLinkCode: string | null = initialDeepLink.code;
	let otpSubmitLock = false;

	const requestOtpMutation = createRequestOtpMutation();
	const verifyOtpMutation = createVerifyOtpMutation();
	const isOtpVerificationPending = $derived(isVerifyingOtp || verifyOtpMutation.isPending);

	async function handleEmailSubmit() {
		error = null;

		if (!email || !email.includes('@')) {
			error = m['auth.login.error_invalid_email']();

			return;
		}

		if (deepLinkCode && otpCode === deepLinkCode) {
			step = 'otp';

			return;
		}

		try {
			await requestOtpMutation.mutateAsync({ email, locale: getLocale() });
			step = 'otp';

			const devOtp = getDevLoginOtp();
			if (devOtp) {
				otpCode = devOtp;
			}
		} catch (err: unknown) {
			toast.error(getApiErrorMessage(err, m['auth.login.error_send_otp']()));
		}
	}

	async function handleOtpSubmit() {
		if (otpSubmitLock || verifyOtpMutation.isPending) {
			return;
		}

		error = null;

		if (!otpCode || otpCode.length !== 6) {
			error = m['auth.login.error_invalid_otp']();
			isVerifyingOtp = false;

			return;
		}

		otpSubmitLock = true;
		isVerifyingOtp = true;

		try {
			const user = await verifyOtpMutation.mutateAsync({ email, code: otpCode });

			authStore.setUser(user);

			await goto(resolve('/(private)'), { replace: true });
		} catch (err: unknown) {
			isVerifyingOtp = false;

			// A wrong or expired code belongs to the field; anything else is not about what was typed.
			if (isAxiosError(err) && err.response?.status === 401) {
				error = getApiErrorMessage(err, m['auth.login.error_verify_otp']());
			} else {
				toast.error(getApiErrorMessage(err, m['auth.login.error_generic']()));
			}
		} finally {
			otpSubmitLock = false;
		}
	}

	function handleOtpComplete(code: string) {
		otpCode = code;
		void handleOtpSubmit();
	}

	function clearLoginDeepLinkQuery() {
		if (!page.url.searchParams.has('email') && !page.url.searchParams.has('code')) {
			return;
		}

		replaceState(resolve('/(public)/login'), {});
	}

	function consumeLoginDeepLink() {
		if (!browser) {
			return;
		}

		const key = loginDeepLinkKey(page.url.searchParams);

		if (!key || key === consumedDeepLinkKey) {
			return;
		}

		const link = parseLoginDeepLink(page.url.searchParams);

		if (link.email) {
			email = link.email;
			step = 'otp';
		}

		if (link.code) {
			otpCode = link.code;
			deepLinkCode = link.code;
		}

		clearLoginDeepLinkQuery();
		consumedDeepLinkKey = key;

		if (link.email && link.code) {
			isVerifyingOtp = true;
			void handleOtpSubmit();
		}
	}

	// replaceState throws until the client router has finished starting.
	function scheduleConsumeLoginDeepLink(attempt = 0) {
		try {
			consumeLoginDeepLink();
		} catch (error) {
			const routerNotReady =
				error instanceof Error && error.message.includes('before router is initialized');

			if (routerNotReady && attempt < 10) {
				setTimeout(() => scheduleConsumeLoginDeepLink(attempt + 1));

				return;
			}

			throw error;
		}
	}

	onMount(() => {
		scheduleConsumeLoginDeepLink();
	});

	afterNavigate(() => {
		scheduleConsumeLoginDeepLink();
	});
</script>

<svelte:head>
	<title>{m['auth.login.title']()}</title>
</svelte:head>

<AmbientBackground />

<div class="relative z-10 mx-auto w-full max-w-sm px-4" data-testid={E2E_TEST_IDS.login.page}>
	<div class="mb-6 flex justify-center">
		<OrdLogo size="xl" animate id="login-ord-logo" />
	</div>

	<div {@attach loginCopyIntro}>
		<h1 data-intro class="heading-2 mb-2 text-center">
			{step === 'email' ? m['auth.login.title']() : m['auth.login.verify_otp_title']()}
		</h1>
		<p data-intro class="mb-8 text-center text-base leading-6 text-ink-muted">
			{step === 'email' ? m['auth.login.email_subtitle']() : m['auth.login.otp_subtitle']({ email })}
		</p>

		{#if error}
			<div class="mb-4" id={errorId} data-testid={E2E_TEST_IDS.login.error}>
				<Alert>
					<span class="font-medium">{m['auth.login.error_prefix']()}</span>
					{error}
				</Alert>
			</div>
		{/if}

		<div data-intro class="relative" bind:this={stepAreaEl}>
			{#key step}
				<div
					in:enterFade={{ duration: stepFadeIn, delay: stepFadeDelay }}
					out:leaveAbsolute={{ duration: stepFadeOut }}
				>
					{#if step === 'email'}
						<form
							class="flex flex-col gap-4"
							data-testid={E2E_TEST_IDS.login.emailForm}
							onsubmit={(e) => {
								e.preventDefault();
								void handleEmailSubmit();
							}}
						>
							<Input
								dataTestId={E2E_TEST_IDS.login.emailInput}
								type="email"
								bind:value={email}
								leftAdornment={Mail}
								inputClass="h-12 text-base"
								adornmentClass="w-5 h-5"
								placeholder={m['auth.login.email_placeholder']()}
								ariaLabel={m['auth.login.email_placeholder']()}
								ariaDescribedBy={error ? errorId : undefined}
							/>

							<Button
								class="h-12 w-full justify-center text-base"
								dataTestId={E2E_TEST_IDS.login.emailSubmit}
								disabled={requestOtpMutation.isPending || !email || !email.includes('@')}
								onClick={() => void handleEmailSubmit()}
							>
								<span class="inline-flex items-center gap-1.5">
									{requestOtpMutation.isPending
										? m['auth.login.sending_code']()
										: m['auth.login.continue_button']()}
									{#if requestOtpMutation.isPending}
										<Loader2 class="size-4 shrink-0 animate-spin" aria-hidden="true" />
									{:else}
										<ArrowRight class="size-4 shrink-0" aria-hidden="true" />
									{/if}
								</span>
							</Button>
						</form>
					{:else}
						<form
							class="flex flex-col gap-4"
							data-testid={E2E_TEST_IDS.login.otpForm}
							onsubmit={(e) => {
								e.preventDefault();
								void handleOtpSubmit();
							}}
						>
							<OtpInput
								bind:value={otpCode}
								oncomplete={handleOtpComplete}
								error={!!error}
								ariaDescribedBy={error ? errorId : undefined}
								disabled={isOtpVerificationPending}
							/>
							<p class="text-center text-base text-ink-muted">
								{m['auth.login.otp_instruction']()}
							</p>

							<Button
								class="h-12 w-full justify-center text-base"
								dataTestId={E2E_TEST_IDS.login.otpSubmit}
								disabled={isOtpVerificationPending || otpCode.length !== 6}
								onClick={() => void handleOtpSubmit()}
							>
								<span class="inline-flex items-center gap-1.5">
									{isOtpVerificationPending ? m['auth.login.verifying']() : m['auth.login.verify_button']()}
									{#if isOtpVerificationPending}
										<Loader2 class="size-4 shrink-0 animate-spin" aria-hidden="true" />
									{:else}
										<ShieldCheck class="size-4 shrink-0" aria-hidden="true" />
									{/if}
								</span>
							</Button>
						</form>
					{/if}
				</div>
			{/key}
		</div>
	</div>
</div>

<style>
	@media (prefers-reduced-motion: no-preference) {
		[data-intro] {
			opacity: 0;
		}
	}
</style>
