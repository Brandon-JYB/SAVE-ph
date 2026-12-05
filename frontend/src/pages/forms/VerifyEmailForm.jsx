import { useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabase";
import CtaButton from "../../components/actions/CtaButton";

const DEFAULT_API_BASE = "/api";

/**
 * Reusable OTP Verification Form
 *
 * Supports:
 * 1. Custom handlers via `onVerify(code, target)` and `onResend(target)`
 * 2. Built-in "supabase" strategy (signup, email_change, recovery, magiclink, etc.)
 * 3. Built-in "api" strategy (configurable endpoints & payload)
 */
export default function OtpVerificationForm({
    // Target & Display
    target = "", // email or phone
    title = "Verify your email!",
    subtitle,
    fixLabel = "Fix Email",
    confirmLabel = "Confirm",
    length = 6,
    initialCooldown = 60,
    autoFocus = true,

    // Strategy Config ("supabase" | "api" | "custom")
    strategy = "supabase",
    otpType = "email", // Supabase types: "email" | "signup" | "recovery" | "email_change" | "sms"
    resendMeta,
    shouldCreateUser = true,

    // API Strategy Config
    apiBase = DEFAULT_API_BASE,
    verifyEndpoint = "/verify-otp",
    resendEndpoint = "/resend-otp",
    extraPayload = {},

    // Custom Override Handlers (takes priority over strategy if provided)
    onVerify,
    onResend,

    // Lifecycle Callbacks
    onVerified,
    onFixTarget,
}) {
    const emptyDigits = Array(length).fill("");
    const [digits, setDigits] = useState(emptyDigits);
    const [error, setError] = useState("");
    const [info, setInfo] = useState("");
    const [busy, setBusy] = useState(false);
    const [cooldown, setCooldown] = useState(initialCooldown);
    const inputRefs = useRef([]);

    // Auto-focus first input on mount
    useEffect(() => {
        if (autoFocus) {
            inputRefs.current[0]?.focus();
        }
    }, [autoFocus]);

    // Countdown timer
    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    const normalizedTarget = target.trim().toLowerCase();

    function handleDigitChange(index, rawValue) {
        const clean = rawValue.replace(/\D/g, "");
        if (!clean) {
            const next = [...digits];
            next[index] = "";
            setDigits(next);
            return;
        }

        // Support pasting full code into any box
        if (clean.length > 1) {
            const slice = clean.slice(0, length).split("");
            const next = [...emptyDigits];
            slice.forEach((ch, i) => {
                next[i] = ch;
            });
            setDigits(next);
            setError("");
            inputRefs.current[Math.min(slice.length, length - 1)]?.focus();
            return;
        }

        const next = [...digits];
        next[index] = clean;
        setDigits(next);
        setError("");

        if (index < length - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    }

    function handleDigitKeyDown(index, event) {
        if (event.key === "Backspace" && !digits[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    }

    async function executeVerify(code) {
        // 1. Custom handler takes priority
        if (onVerify) {
            return await onVerify({ code, target: normalizedTarget, ...extraPayload });
        }

        // 2. Supabase Auth OTP
        if (strategy === "supabase") {
            const { data, error: verifyError } = await supabase.auth.verifyOtp({
                email: normalizedTarget,
                token: code,
                type: otpType,
            });
            if (verifyError) throw verifyError;
            return data;
        }

        // 3. Custom REST API
        if (strategy === "api") {
            const res = await fetch(`${apiBase}${verifyEndpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: normalizedTarget,
                    token: code,
                    ...extraPayload,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.detail || data.message || "Invalid or expired code.");
            }
            return data;
        }

        throw new Error("No verification strategy or onVerify handler provided.");
    }

    async function executeResend() {
        // 1. Custom handler takes priority
        if (onResend) {
            return await onResend({ target: normalizedTarget, ...extraPayload });
        }

        // 2. Supabase Auth Resend
        if (strategy === "supabase") {
            // For signup / email_change, supabase.auth.resend is preferred;
            // for passwordless login/registration, signInWithOtp is used.
            if (otpType === "signup" || otpType === "email_change") {
                const { error: resendError } = await supabase.auth.resend({
                    type: otpType,
                    email: normalizedTarget,
                });
                if (resendError) throw resendError;
            } else {
                const { error: resendError } = await supabase.auth.signInWithOtp({
                    email: normalizedTarget,
                    options: {
                        shouldCreateUser,
                        ...(resendMeta ? { data: resendMeta } : {}),
                    },
                });
                if (resendError) throw resendError;
            }
            return;
        }

        // 3. Custom REST API
        if (strategy === "api") {
            const res = await fetch(`${apiBase}${resendEndpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: normalizedTarget,
                    ...extraPayload,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.detail || data.message || "Could not resend the code.");
            }
            return;
        }

        throw new Error("No resend strategy or onResend handler provided.");
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setInfo("");

        const code = digits.join("");
        if (code.length !== length) {
            setError(`Enter all ${length} digits from your verification message.`);
            return;
        }

        setBusy(true);
        try {
            const result = await executeVerify(code);
            onVerified?.(normalizedTarget, result);
        } catch (err) {
            setError(
                err?.message ||
                    "That code is incorrect or has expired. Check it or request a new one."
            );
            setDigits(emptyDigits);
            inputRefs.current[0]?.focus();
        } finally {
            setBusy(false);
        }
    }

    async function handleResend() {
        if (cooldown > 0 || busy) return;
        setError("");
        setInfo("");
        setBusy(true);

        try {
            await executeResend();
            setCooldown(initialCooldown);
            setDigits(emptyDigits);
            inputRefs.current[0]?.focus();
            setInfo(`Sent a fresh ${length}-digit code to ${target || "your inbox"}.`);
        } catch (err) {
            setError(err?.message || "Could not resend the code. Try again.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} noValidate>
            <div className="reg-panel__head">
                <h2 className="reg-step-title">{title}</h2>
            </div>

            <div className="reg-center">
                <p className="reg-hint">
                    {subtitle || (
                        <>
                            Enter the {length}-digit code sent to{" "}
                            <strong>{target || "your email address"}</strong>.
                        </>
                    )}
                </p>

                <div
                    className="otp-boxes"
                    role="group"
                    aria-label={`${length}-digit verification code`}
                >
                    {digits.map((digit, index) => (
                        <input
                            key={index}
                            ref={(el) => {
                                inputRefs.current[index] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            autoComplete={index === 0 ? "one-time-code" : "off"}
                            maxLength={length}
                            value={digit}
                            onChange={(e) => handleDigitChange(index, e.target.value)}
                            onKeyDown={(e) => handleDigitKeyDown(index, e)}
                            aria-label={`Digit ${index + 1}`}
                            aria-invalid={!!error}
                            className="otp-box"
                            disabled={busy}
                        />
                    ))}
                </div>

                {error && (
                    <p className="reg-error reg-center" role="alert">
                        {error}
                    </p>
                )}
                {info && <p className="reg-hint reg-center">{info}</p>}
            </div>

            <div className="reg-actions reg-actions--otp">
                {onFixTarget ? (
                    <CtaButton
                        type="button"
                        size="sm"
                        variant="ghost"
                        direction="left"
                        onClick={onFixTarget}
                        disabled={busy}
                    >
                        {fixLabel}
                    </CtaButton>
                ) : (
                    <span aria-hidden="true" />
                )}

                <CtaButton
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={handleResend}
                    disabled={cooldown > 0 || busy}
                >
                    {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                </CtaButton>

                <CtaButton type="submit" size="sm" disabled={busy}>
                    {busy ? "Checking…" : confirmLabel}
                </CtaButton>
            </div>
        </form>
    );
}