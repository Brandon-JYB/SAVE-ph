import { useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabase";
import ArrowCircleIcon from "../../svg/ArrowCircleIcon";

const API_BASE = "http://127.0.0.1:8000";
const EMPTY_DIGITS = ["", "", "", "", "", ""];

export default function VerifyEmailForm({
    email = "",
    role = "farmer",
    resendMeta,
    initialCooldown = 60,
    onVerified,
    onFixEmail,
}) {
    const [digits, setDigits] = useState(EMPTY_DIGITS);
    const [error, setError] = useState("");
    const [info, setInfo] = useState("");
    const [busy, setBusy] = useState(false);
    const [cooldown, setCooldown] = useState(initialCooldown);
    const inputRefs = useRef([]);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    function handleDigitChange(index, rawValue) {
        const clean = rawValue.replace(/\D/g, "");
        if (!clean) {
            const next = [...digits];
            next[index] = "";
            setDigits(next);
            return;
        }

        // Support pasting a full 6-digit code into any box
        if (clean.length > 1) {
            const slice = clean.slice(0, 6).split("");
            const next = [...EMPTY_DIGITS];
            slice.forEach((ch, i) => {
                next[i] = ch;
            });
            setDigits(next);
            setError("");
            inputRefs.current[Math.min(slice.length, 5)]?.focus();
            return;
        }

        const next = [...digits];
        next[index] = clean;
        setDigits(next);
        setError("");
        if (index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    }

    function handleDigitKeyDown(index, event) {
        if (event.key === "Backspace" && !digits[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setInfo("");

        const code = digits.join("");
        if (code.length !== 6) {
            setError("Enter all 6 digits from your verification email.");
            return;
        }

        const normalizedEmail = email.trim().toLowerCase();
        setBusy(true);

        try {
            if (role === "farmer") {
                const { error: verifyError } = await supabase.auth.verifyOtp({
                    email: normalizedEmail,
                    token: code,
                    type: "email",
                });
                if (verifyError) throw verifyError;
            } else {
                const res = await fetch(`${API_BASE}/verify-otp`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: normalizedEmail, token: code }),
                });
                if (!res.ok) {
                    const errData = await res.json().catch(() => ({}));
                    throw new Error(errData.detail || "Invalid or expired code.");
                }
            }

            onVerified?.(normalizedEmail);
        } catch {
            setError("That code is incorrect or has expired. Check it or request a new one.");
            setDigits(EMPTY_DIGITS);
            inputRefs.current[0]?.focus();
        } finally {
            setBusy(false);
        }
    }

    async function handleResend() {
        if (cooldown > 0 || busy) return;
        setError("");
        setInfo("");

        const normalizedEmail = email.trim().toLowerCase();

        if (role === "farmer") {
            const { error: resendError } = await supabase.auth.signInWithOtp({
                email: normalizedEmail,
                options: {
                    shouldCreateUser: true,
                    ...(resendMeta ? { data: resendMeta } : {}),
                },
            });
            if (resendError) {
                setError(resendError.message || "Could not resend the code. Try again.");
                return;
            }
        } else {
            const res = await fetch(`${API_BASE}/resend-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: normalizedEmail }),
            });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                setError(errData.detail || "Could not resend the code. Try again.");
                return;
            }
        }

        setCooldown(60);
        setDigits(EMPTY_DIGITS);
        inputRefs.current[0]?.focus();
        setInfo(`Sent a fresh 6-digit code to ${email || "your inbox"}.`);
    }

    return (
        <form onSubmit={handleSubmit} noValidate>
            <div className="reg-panel__head">
                <h2 className="reg-step-title">Verify your email</h2>
            </div>

            <div className="reg-center">
                <p className="reg-hint">
                    Enter the 6-digit code sent to{" "}
                    <strong>{email || "your email address"}</strong>.
                </p>

                <div
                    className="otp-boxes"
                    role="group"
                    aria-label="6-digit verification code"
                >
                    {digits.map((digit, index) => (
                        <input
                            key={index}
                            ref={(el) => {
                                inputRefs.current[index] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={digit}
                            onChange={(e) => handleDigitChange(index, e.target.value)}
                            onKeyDown={(e) => handleDigitKeyDown(index, e)}
                            aria-label={`Digit ${index + 1}`}
                            aria-invalid={!!error}
                            className="otp-box"
                        />
                    ))}
                </div>

                {error && (
                    <p className="reg-error reg-center" role="alert">
                        {error}
                    </p>
                )}
                {info && <p className="reg-hint reg-center">{info}</p>}

                {onFixEmail && (
                    <p className="reg-switch-link">
                        Entered the wrong email?{" "}
                        <button
                            type="button"
                            className="reg-link-btn"
                            onClick={onFixEmail}
                        >
                            Go back and fix it
                        </button>
                    </p>
                )}
            </div>

            <div className="reg-actions reg-actions--between">
                <button
                    type="button"
                    className="reg-btn reg-btn--ghost"
                    onClick={handleResend}
                    disabled={cooldown > 0 || busy}
                >
                    {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                </button>
                <button
                    type="submit"
                    className="cta-btn reg-cta-submit"
                    disabled={busy}
                >
                    <span className="cta-btn__text">
                        {busy ? "Checking…" : "Confirm"}
                    </span>
                    <ArrowCircleIcon className="cta-btn__icon" />
                </button>
            </div>
        </form>
    );
}