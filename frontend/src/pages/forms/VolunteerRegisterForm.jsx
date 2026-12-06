import { useEffect, useState } from "react";

/*  ---------- COMPONENTS/ACTIONS ----------  */
import CtaButton from "../../components/actions/CtaButton";
import Checkbox from "../../components/actions/Checkbox";

/*  ---------- COMPONENTS/FORMS ----------  */
import FormField from "./FormField";
import PrivacyNotice from "./PrivacyNotice";
import OtpVerificationForm from "./VerifyEmailForm";

/*  ---------- API ----------  */
import { getFarms, submitRegistration, saveContactPreferences } from "../../api/Client";

/*  ---------- ASSETS ----------  */
import coconutFarmImg from "../../images/farm-coconut.jpg";
import riceFarmImg from "../../images/farm-rice.webp";
import vegetableFarmImg from "../../images/farm-vegetable.jpg";
import defaultFarmImg from "../../images/body-bg.jpg";

const STEPS = [
    "Email & Number",
    "Farm Selection",
    "Confirm Match",
    "Verify Email",
    "Keep In Touch",
];

const EMPTY_FORM = {
    fullName: "",
    email: "",
    phone: "",
    preferredDate: "",
    farmId: "",
    emailUpdates: true,
    smsUpdates: false,
    privacyAgreed: false,
};

function resolveFarmImage(farm) {
    if (farm.image) return farm.image;
    const label = `${farm.name} ${farm.focus}`.toLowerCase();
    if (label.includes("coconut")) return coconutFarmImg;
    if (label.includes("rice")) return riceFarmImg;
    if (label.includes("vegetable")) return vegetableFarmImg;
    return defaultFarmImg;
}

export default function VolunteerRegisterForm({
    initialStep = 0,
    initialRef = "",
    initialVerified = false,
}) {
    const [step, setStep] = useState(initialStep);
    const [form, setForm] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);
    const [referenceCode, setReferenceCode] = useState(initialRef);
    const [emailVerified, setEmailVerified] = useState(initialVerified);
    const [registrationDone, setRegistrationDone] = useState(false);

    const [farms, setFarms] = useState([]);
    const [farmsError, setFarmsError] = useState("");

    useEffect(() => {
        setFarmsError("");
        getFarms(form.preferredDate)
            .then(setFarms)
            .catch(() =>
                setFarmsError("We couldn't load the farm list. Refresh the page to try again.")
            );
    }, [form.preferredDate]);

    const selectedFarm = farms.find((farm) => String(farm.id) === String(form.farmId));

    function updateForm(event) {
        const { name, value, type, checked } = event.target;
        setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
        setErrors((prev) => ({ ...prev, [name]: undefined }));
    }

    function resetForm() {
        setForm(EMPTY_FORM);
        setStep(0);
        setReferenceCode("");
        setEmailVerified(false);
        setRegistrationDone(false);
        setErrors({});
    }

    function validateStep1() {
        const next = {};
        if (!form.fullName.trim()) next.fullName = "Enter your full name.";
        if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
        const digitsOnly = form.phone.replace(/[\s-]/g, "");
        if (!/^(\+63|0)?9\d{9}$/.test(digitsOnly)) {
            next.phone = "Enter a valid mobile number, like 0917 123 4567.";
        }
        if (!form.preferredDate) next.preferredDate = "Pick the date you'd like to join.";
        return next;
    }

    function validateStep2() {
        return form.farmId ? {} : { farmId: "Choose a farm to continue." };
    }

    function validateStep3() {
        return form.privacyAgreed
            ? {}
            : { privacyAgreed: "Please agree to the Data Privacy Notice to confirm your match." };
    }

    function goNext() {
        const found = step === 0 ? validateStep1() : step === 1 ? validateStep2() : {};
        if (Object.keys(found).length) {
            setErrors(found);
            return;
        }
        setErrors({});
        setStep((s) => s + 1);
    }

    function goBack() {
        setErrors({});
        setStep((s) => Math.max(0, s - 1));
    }

    function goFixEmail() {
        setEmailVerified(false);
        setErrors({});
        setStep(0);
    }

    async function confirmMatch() {
        const found = validateStep3();
        if (Object.keys(found).length) {
            setErrors(found);
            return;
        }

        setErrors({});
        setEmailVerified(false);
        setBusy(true);
        try {
            const res = await fetch("/api/resend-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: form.email.trim().toLowerCase(),
                    role: "student",
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.detail || data.message || "Could not send the code.");
            }
            setStep(3);
        } catch (err) {
            setErrors({
                form: err.message || "Could not send the verification code. Try again.",
            });
        } finally {
            setBusy(false);
        }
    }

    async function completeRegistrationAfterVerify() {
        setBusy(true);
        setErrors((prev) => ({ ...prev, form: undefined }));
        try {
            const result = await submitRegistration({
                fullName: form.fullName,
                email: form.email,
                phone: form.phone,
                preferredDate: form.preferredDate,
                farmId: form.farmId,
            });
            setReferenceCode(result.referenceCode || "");
            setEmailVerified(true);
        } catch (err) {
            setErrors({
                form:
                    err.message ||
                    "Your email was verified, but we couldn't save your registration. Try again.",
            });
        } finally {
            setBusy(false);
        }
    }

    async function finishContactPrefs() {
        setBusy(true);
        setErrors((prev) => ({ ...prev, form: undefined }));
        try {
            await saveContactPreferences(referenceCode, {
                emailUpdates: Boolean(form.emailUpdates),
                smsUpdates: Boolean(form.smsUpdates),
            });
            setRegistrationDone(true);
        } catch (err) {
            setErrors({
                form: err.message || "We couldn't save your preferences. Try again.",
            });
        } finally {
            setBusy(false);
        }
    }

    function renderStep() {
        switch (step) {
            case 0:
                return (
                    <>
                        <h2 className="reg-step-title">Your details go here!</h2>
                        <FormField id="fullName" label="Full Name" error={errors.fullName}>
                            <input
                                id="fullName"
                                name="fullName"
                                type="text"
                                autoComplete="name"
                                placeholder="Juan Dela Cruz"
                                value={form.fullName}
                                onChange={updateForm}
                                aria-invalid={!!errors.fullName}
                                aria-describedby={errors.fullName ? "fullName-error" : undefined}
                            />
                        </FormField>
                        <FormField
                            id="email"
                            label="Email"
                            error={errors.email}
                            hint="We use this to confirm your match."
                        >
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="juan.delacruz@university.edu.ph"
                                value={form.email}
                                onChange={updateForm}
                                aria-invalid={!!errors.email}
                                aria-describedby={errors.email ? "email-error" : undefined}
                            />
                        </FormField>
                        <FormField
                            id="phone"
                            label="Mobile Number"
                            error={errors.phone}
                        >
                            <input
                                id="phone"
                                name="phone"
                                type="tel"
                                autoComplete="tel"
                                placeholder="0917 123 4567"
                                value={form.phone}
                                onChange={updateForm}
                                aria-invalid={!!errors.phone}
                                aria-describedby={errors.phone ? "phone-error" : undefined}
                            />
                        </FormField>
                        <FormField id="preferredDate" label="Preferred Date" error={errors.preferredDate}>
                            <input
                                id="preferredDate"
                                name="preferredDate"
                                type="date"
                                min={new Date().toISOString().slice(0, 10)}
                                value={form.preferredDate}
                                onChange={updateForm}
                                aria-invalid={!!errors.preferredDate}
                                aria-describedby={
                                    errors.preferredDate ? "preferredDate-error" : undefined
                                }
                            />
                        </FormField>
                    </>
                );

            case 1:
                return (
                    <>
                        <h2 className="reg-step-title">Choose your farm!</h2>
                        <fieldset className="reg-farms">
                            <legend className="reg-sr-only">Available Farms</legend>
                            {farmsError && (
                                <p className="reg-error" role="alert">
                                    {farmsError}
                                </p>
                            )}
                            {farms.map((farm) => (
                                <label key={farm.id} className="reg-farm">
                                    <input
                                        type="radio"
                                        name="farmId"
                                        value={farm.id}
                                        checked={String(form.farmId) === String(farm.id)}
                                        onChange={updateForm}
                                    />
                                    <span className="reg-farm__body">
                                        <span className="reg-farm__media">
                                            <img
                                                src={resolveFarmImage(farm)}
                                                alt=""
                                                loading="lazy"
                                            />
                                        </span>
                                        <span className="reg-farm__info">
                                            <span className="reg-farm__name">{farm.name}</span>
                                            <span className="reg-farm__meta">
                                                {farm.location} · {farm.focus}
                                            </span>
                                            <span className="reg-farm__slots">
                                                {farm.slots} spots left
                                            </span>
                                        </span>
                                    </span>
                                </label>
                            ))}
                        </fieldset>
                        {errors.farmId && (
                            <p className="reg-error" role="alert">
                                {errors.farmId}
                            </p>
                        )}
                    </>
                );

            case 2:
                return (
                    <>
                        <h2 className="reg-step-title">Is it a match?</h2>
                        <dl className="reg-summary">
                            <div>
                                <dt>Name</dt>
                                <dd>{form.fullName}</dd>
                            </div>
                            <div>
                                <dt>Email</dt>
                                <dd>{form.email}</dd>
                            </div>
                            <div>
                                <dt>Mobile</dt>
                                <dd>{form.phone}</dd>
                            </div>
                            <div>
                                <dt>Date</dt>
                                <dd>{form.preferredDate}</dd>
                            </div>
                            <div>
                                <dt>Farm</dt>
                                <dd>
                                    {selectedFarm
                                        ? `${selectedFarm.name}, ${selectedFarm.location}`
                                        : ""}
                                </dd>
                            </div>
                        </dl>
                        <p className="reg-hint">
                            Something wrong? Use Back to fix it before you confirm.
                        </p>

                        <PrivacyNotice
                            id="reg-privacy"
                            checked={form.privacyAgreed}
                            onChange={(val) => {
                                setForm((prev) => ({ ...prev, privacyAgreed: val }));
                                setErrors((prev) => ({ ...prev, privacyAgreed: undefined }));
                            }}
                            error={errors.privacyAgreed}
                            purpose="student volunteer placement and farm matching"
                        />
                    </>
                );

            case 3:
                return emailVerified ? (
                    <div className="reg-center">
                        <span className="reg-code">VERIFIED ✓</span>
                        <h2 className="reg-step-title">Thank you for registering!</h2>
                        <p>
                            {form.email ? (
                                <>
                                    We confirmed <strong>{form.email}</strong> and locked in your slot.
                                </>
                            ) : (
                                "Your email is verified and your volunteer slot is confirmed."
                            )}
                        </p>
                        {referenceCode && (
                            <p className="reg-code">
                                Reference code: <strong>{referenceCode}</strong>
                            </p>
                        )}
                        <p className="reg-hint">
                            Keep this code. You'll need it if you want to change your registration.
                        </p>
                    </div>
                ) : (
<<<<<<< HEAD
                    <VerifyEmailForm
                        email={form.email}
                        role="student"
                        onVerified={completeRegistrationAfterVerify}
                        onFixEmail={goFixEmail}
=======
                    <OtpVerificationForm
                        strategy="api"
                        target={form.email}
                        extraPayload={{ role: "student" }}
                        onVerified={completeRegistrationAfterVerify}
                        onFixTarget={goFixEmail}
>>>>>>> 98d3ce86da3fb5aea62cb94fdba0bf0d8ac024f8
                    />
                );

            case 4:
                return registrationDone ? (
                    <div className="reg-center">
                        <h2 className="reg-step-title">All set!</h2>
                        <p>
                            We'll be in touch before your visit to{" "}
                            {selectedFarm?.name || "the farm"}.
                        </p>
                    </div>
                ) : (
                    <>
                        <h2 className="reg-step-title">Let's keep in touch?</h2>
                        <p>How should we reach you about your visit?</p>
                        <Checkbox
                            className="reg-check"
                            name="emailUpdates"
                            checked={form.emailUpdates}
                            onCheckedChange={(checked) =>
                                setForm((prev) => ({ ...prev, emailUpdates: Boolean(checked) }))
                            }
                        >
                            Email me reminders and updates
                        </Checkbox>
                        <Checkbox
                            className="reg-check"
                            name="smsUpdates"
                            checked={form.smsUpdates}
                            onCheckedChange={(checked) =>
                                setForm((prev) => ({ ...prev, smsUpdates: Boolean(checked) }))
                            }
                        >
                            Text me reminders
                        </Checkbox>
                    </>
                );

            default:
                return null;
        }
    }

    function renderActions() {
        if (step === 0) {
            return (
                <CtaButton size="sm" onClick={goNext}>
                    Choose Farm
                </CtaButton>
            );
        }
        if (step === 1) {
            return (
                <>
                    <CtaButton size="sm" variant="ghost" direction="left" onClick={goBack}>
                        Back
                    </CtaButton>
                    <CtaButton size="sm" onClick={goNext}>
                        Review match
                    </CtaButton>
                </>
            );
        }
        if (step === 2) {
            return (
                <>
                    <CtaButton
                        size="sm"
                        variant="ghost"
                        direction="left"
                        onClick={goBack}
                        disabled={busy}
                    >
                        Back
                    </CtaButton>
                    <CtaButton size="sm" onClick={confirmMatch} disabled={busy}>
                        {busy ? "Sending code…" : "Continue to email verification"}
                    </CtaButton>
                </>
            );
        }
        if (step === 3 && !emailVerified) {
            return null;
        }
        if (step === 3 && emailVerified) {
            return (
                <CtaButton size="sm" onClick={() => setStep(4)}>
                    Set contact preferences
                </CtaButton>
            );
        }
        if (step === 4 && !registrationDone) {
            return (
                <CtaButton size="sm" onClick={finishContactPrefs} disabled={busy}>
                    {busy ? "Saving…" : "Save preferences"}
                </CtaButton>
            );
        }
        return (
            <CtaButton size="sm" variant="ghost" direction="left" onClick={resetForm}>
                Register someone else
            </CtaButton>
        );
    }

    const actions = renderActions();

    return (
        <>
            <ol className="reg-steps" aria-label="Registration progress">
                {STEPS.map((label, index) => (
                    <li
                        key={label}
                        className={
                            "reg-steps__item" +
                            (index === step ? " is-current" : "") +
                            (index < step || registrationDone ? " is-done" : "")
                        }
                        aria-current={index === step ? "step" : undefined}
                    >
                        <span className="reg-steps__num">{index + 1}</span>
                        <span className="reg-steps__label">{label}</span>
                    </li>
                ))}
            </ol>
            <div className="reg-panel">
                {renderStep()}
                {errors.form && (
                    <p className="reg-error" role="alert">
                        {errors.form}
                    </p>
                )}
                {actions && <div className="reg-actions">{actions}</div>}
            </div>
        </>
    );
}