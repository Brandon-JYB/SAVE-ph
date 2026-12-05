import { supabase } from "../lib/supabase";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

/*  ---------- COMPONENTS ----------  */
import CtaButton from "../components/actions/CtaButton";
import Section from "../components/layout/Section";
import PrivacyNotice from "./forms/PrivacyNotice";
import VerifyEmailForm from "./forms/VerifyEmailForm";

const FARMER_STEPS = [
    "Owner & Farm Info",
    "Verify Email",
    "Farm & Emergency",
    "Safety Standards",
];

const SAFETY_STANDARDS = [
    {
        name: "hasPotableWater",
        tag: "HYDRATION",
        title: "Clean drinking water & handwashing",
        desc: "Free potable water and washing stations are accessible on-site throughout the shift.",
    },
    {
        name: "hasShadedRest",
        tag: "HEAT SAFETY",
        title: "Shaded rest & recovery area",
        desc: "Covered resting space is provided for regular hydration and shade breaks.",
    },
    {
        name: "hasFirstAidKit",
        tag: "FIRST AID",
        title: "Stocked on-site first-aid kit",
        desc: "A complete, accessible first-aid kit is kept on the farm grounds at all times.",
    },
    {
        name: "commitsSafetyBriefing",
        tag: "ORIENTATION",
        title: "10-minute tool & terrain briefing",
        desc: "Supervisors walk students through safe tool handling and terrain boundaries before starting.",
    },
    {
        name: "noHazardousTasks",
        tag: "PROTECTION",
        title: "Zero heavy machinery or chemical spraying",
        desc: "Student volunteers will never operate motorized equipment or handle pesticides/sprayers.",
    },
];

const INITIAL_DATA = {
    /* Step 1: Owner & Farm Info */
    full_name: "",
    phone: "",
    email: "",
    farm_name: "",
    municipality: "",
    privacyAgreed: false,

    /* Step 3: Farm & Emergency */
    main_crops: "",
    barangay: "",
    max_students: "5",
    safety_lead_name: "",
    emergency_phone: "",
    nearest_health_center: "",
    travel_time_minutes: "",

    /* Step 4: Safety Standards */
    hasPotableWater: false,
    hasShadedRest: false,
    hasFirstAidKit: false,
    commitsSafetyBriefing: false,
    noHazardousTasks: false,
    hazard_notes: "",
    barangay_or_da_ref: "",
};

export default function FarmerRegisterPage() {
    const [searchParams] = useSearchParams();

    const [data, setData] = useState(() => ({
        ...INITIAL_DATA,
        farm_name: searchParams.get("farm") || "",
    }));
    const [step, setStep] = useState(0);
    const [verifiedEmail, setVerifiedEmail] = useState("");
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const confirmedCount = SAFETY_STANDARDS.filter((s) => data[s.name]).length;
    const isCurrentEmailVerified =
        Boolean(verifiedEmail) &&
        data.email.trim().toLowerCase() === verifiedEmail.trim().toLowerCase();

    function updateField(event) {
        const { name, value, type, checked } = event.target;
        setData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
        setErrors((prev) => ({
            ...prev,
            [name]: undefined,
            safety: undefined,
            form: undefined,
        }));
    }

    function validateStep1() {
        const next = {};
        if (!data.full_name.trim()) {
            next.full_name = "Enter the farm owner or manager's full name.";
        }
        const digitsOnly = data.phone.replace(/[\s-]/g, "");
        if (!/^(\+63|0)?9\d{9}$/.test(digitsOnly)) {
            next.phone = "Enter a valid mobile number, like 0917 123 4567.";
        }
        if (!/^\S+@\S+\.\S+$/.test(data.email)) {
            next.email = "Enter a valid email address.";
        }
        if (!data.farm_name.trim()) {
            next.farm_name = "Enter your farm's official name.";
        }
        if (!data.municipality.trim()) {
            next.municipality = "Enter your city or municipality.";
        }
        if (!data.privacyAgreed) {
            next.privacyAgreed = "Please agree to the Data Privacy Notice to continue.";
        }
        return next;
    }

    function validateStep3() {
        const next = {};
        if (!data.main_crops.trim()) {
            next.main_crops = "List your main crops or volunteer activities.";
        }
        if (!data.barangay.trim()) {
            next.barangay = "Enter your barangay.";
        }
        if (!data.safety_lead_name.trim()) {
            next.safety_lead_name = "Enter the on-site safety supervisor's name.";
        }
        const digitsOnly = data.emergency_phone.replace(/[\s-]/g, "");
        if (!/^(\+63|0)?9\d{9}$/.test(digitsOnly)) {
            next.emergency_phone = "Enter a valid mobile number for emergencies.";
        }
        if (!data.nearest_health_center.trim()) {
            next.nearest_health_center = "Enter the nearest health center or hospital.";
        }
        if (!data.travel_time_minutes || Number(data.travel_time_minutes) < 1) {
            next.travel_time_minutes = "Enter estimated travel time in minutes.";
        }
        return next;
    }

    function validateStep4() {
        const next = {};
        if (confirmedCount < SAFETY_STANDARDS.length) {
            next.safety = `Confirm all ${SAFETY_STANDARDS.length} student safety standards (${confirmedCount}/${SAFETY_STANDARDS.length} checked).`;
        }
        return next;
    }

    async function handleStep1Next(event) {
        event.preventDefault();
        const found = validateStep1();
        if (Object.keys(found).length) {
            setErrors(found);
            return;
        }

        // If they already verified this exact email and went back, let them proceed
        if (isCurrentEmailVerified) {
            setErrors({});
            setStep(2);
            return;
        }

        setBusy(true);
        try {
            const normalizedEmail = data.email.trim().toLowerCase();

            // Send OTP via FastAPI without creating any database record yet
            const res = await fetch("/api/resend-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: normalizedEmail,
                    role: "farmer",
                }),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(
                    errData.detail || "We couldn't send your verification code. Try again."
                );
            }

            setErrors({});
            setStep(1); // Advance to Step 2: Verify Email
        } catch (err) {
            setErrors({
                form: err.message || "We couldn't send your verification code. Try again.",
            });
        } finally {
            setBusy(false);
        }
    }

    function handleStep3Next(event) {
        event.preventDefault();
        const found = validateStep3();
        if (Object.keys(found).length) {
            setErrors(found);
            return;
        }
        setErrors({});
        setStep(3);
    }

    async function handleFinalSubmit(event) {
        event.preventDefault();
        const found = validateStep4();
        if (Object.keys(found).length) {
            setErrors(found);
            return;
        }

        if (!isCurrentEmailVerified) {
            setErrors({
                form: "Please verify your email before submitting your registration.",
            });
            setStep(1);
            return;
        }

        setBusy(true);
        try {
            const payload = {
                email: verifiedEmail,
                full_name: data.full_name.trim(),
                phone: data.phone.trim(),
                farm_name: data.farm_name.trim(),
                municipality: data.municipality.trim(),
                barangay: data.barangay.trim(),
                main_crops: data.main_crops.trim(),
                max_students: Number.parseInt(data.max_students, 10) || 5,
                safety_lead_name: data.safety_lead_name.trim(),
                emergency_phone: data.emergency_phone.trim(),
                nearest_health_center: data.nearest_health_center.trim(),
                travel_time_minutes: Number.parseInt(data.travel_time_minutes, 10),
                hazard_notes: data.hazard_notes.trim() || null,
                barangay_or_da_ref: data.barangay_or_da_ref.trim() || null,
                safety_standards_met: confirmedCount === SAFETY_STANDARDS.length,
            };

            const { error } = await supabase
                .from("registrations")
                .insert([payload]);

            if (error) throw error;

            setSubmitted(true);
        } catch (err) {
            setErrors({
                form: err.message || "We couldn't submit your farm registration. Try again.",
            });
        } finally {
            setBusy(false);
        }
    }

    return (
        <Section id="FarmerRegister" tone="dark" watermark="FARM">
            <div className="reg reg--wide">
                <header className="reg-header reg-header--ruled">
                    <p className="reg-eyebrow">partner with SavePH</p>
                    <h1>Farmer & farm registration</h1>
                    <p className="reg-lede">four quick steps to host college volunteers safely</p>
                </header>

                <div className="partner-strip">
                    <div className="partner-strip__card--dark">
                        <span className="bento__label">PERKS</span>
                        <div className="partner-strip__metrics">
                            <div>
                                <strong>01</strong>
                                <span>Extra hands for planting & harvest</span>
                            </div>
                            <div>
                                <strong>02</strong>
                                <span>Safety-vetted student groups</span>
                            </div>
                            <div>
                                <strong>AI</strong>
                                <span>Crop yield & quarter insights</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="reg-card">
                    <ol className="reg-steps" aria-label="Farmer onboarding progress">
                        {FARMER_STEPS.map((label, index) => (
                            <li
                                key={label}
                                className={
                                    "reg-steps__item" +
                                    (!submitted && index === step ? " is-current" : "") +
                                    (index < step || submitted ? " is-done" : "")
                                }
                                aria-current={!submitted && index === step ? "step" : undefined}
                            >
                                <span className="reg-steps__num">{index + 1}</span>
                                <span className="reg-steps__label">{label}</span>
                            </li>
                        ))}
                    </ol>

                    <div className="reg-panel">
                        {submitted ? (
                            <div className="reg-center reg-success-box">
                                <span className="reg-code">STATUS: SAFETY REVIEW PENDING</span>
                                <h2 className="reg-step-title">Farm profile submitted!</h2>
                                <p>
                                    Thank you, <strong>{data.full_name}</strong>! SavePH coordinators
                                    will review <strong>{data.farm_name}</strong>'s emergency contacts
                                    and {SAFETY_STANDARDS.length}/{SAFETY_STANDARDS.length} safety
                                    standards before opening student volunteer slots.
                                </p>
                                <div className="reg-actions reg-actions--center">
                                    <CtaButton to="/" size="sm" variant="ghost" direction="left">
                                        Back to Home
                                    </CtaButton>
                                </div>
                            </div>
                        ) : step === 0 ? (
                            <form onSubmit={handleStep1Next} noValidate>
                                <div className="reg-panel__head">
                                    <h2 className="reg-step-title">OWNER & FARM CONTACT</h2>
                                </div>

                                <div className="reg-row">
                                    <div className="reg-field">
                                        <label htmlFor="farmer-full_name">Owner/Manager Full Name</label>
                                        <input
                                            id="farmer-full_name"
                                            name="full_name"
                                            type="text"
                                            autoComplete="name"
                                            placeholder="Juan Dela Cruz"
                                            value={data.full_name}
                                            onChange={updateField}
                                            aria-invalid={!!errors.full_name}
                                        />
                                        {errors.full_name && (
                                            <p className="reg-error" role="alert">{errors.full_name}</p>
                                        )}
                                    </div>

                                    <div className="reg-field">
                                        <label htmlFor="farmer-phone">Mobile Number</label>
                                        <input
                                            id="farmer-phone"
                                            name="phone"
                                            type="tel"
                                            autoComplete="tel"
                                            placeholder="0917 123 4567"
                                            value={data.phone}
                                            onChange={updateField}
                                            aria-invalid={!!errors.phone}
                                        />
                                        {errors.phone && (
                                            <p className="reg-error" role="alert">{errors.phone}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="reg-field">
                                    <label htmlFor="farmer-email">Email Address</label>
                                    <input
                                        id="farmer-email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        placeholder="juan@farmname.ph"
                                        value={data.email}
                                        onChange={updateField}
                                        aria-invalid={!!errors.email}
                                    />
                                    <p className="reg-hint">
                                        We'll send a 6-digit verification code here in Step 2.
                                    </p>
                                    {errors.email && (
                                        <p className="reg-error" role="alert">{errors.email}</p>
                                    )}
                                </div>

                                <div className="reg-row">
                                    <div className="reg-field">
                                        <label htmlFor="farmer-farm_name">Farm Name</label>
                                        <input
                                            id="farmer-farm_name"
                                            name="farm_name"
                                            type="text"
                                            placeholder="San Pablo Highland Organic Farm"
                                            value={data.farm_name}
                                            onChange={updateField}
                                            aria-invalid={!!errors.farm_name}
                                        />
                                        {errors.farm_name && (
                                            <p className="reg-error" role="alert">{errors.farm_name}</p>
                                        )}
                                    </div>

                                    <div className="reg-field">
                                        <label htmlFor="farmer-municipality">City/Municipality</label>
                                        <input
                                            id="farmer-municipality"
                                            name="municipality"
                                            type="text"
                                            placeholder="San Pablo City"
                                            value={data.municipality}
                                            onChange={updateField}
                                            aria-invalid={!!errors.municipality}
                                        />
                                        {errors.municipality && (
                                            <p className="reg-error" role="alert">{errors.municipality}</p>
                                        )}
                                    </div>
                                </div>

                                <PrivacyNotice
                                    id="farmer-privacy"
                                    checked={data.privacyAgreed}
                                    onChange={(val) => {
                                        setData((prev) => ({ ...prev, privacyAgreed: val }));
                                        setErrors((prev) => ({ ...prev, privacyAgreed: undefined }));
                                    }}
                                    error={errors.privacyAgreed}
                                    purpose="farmer account verification and farm onboarding"
                                />

                                {errors.form && (
                                    <p className="reg-error" role="alert">{errors.form}</p>
                                )}

                                <div className="reg-actions">
                                    <CtaButton type="submit" size="sm" disabled={busy}>
                                        {busy
                                            ? "Sending code…"
                                            : isCurrentEmailVerified
                                                ? "Next: Farm & Emergency"
                                                : "Verify Email"}
                                    </CtaButton>
                                </div>
                            </form>
                        ) : step === 1 ? (
                            <VerifyEmailForm
                                email={data.email}
                                role="farmer"
                                onVerified={(confirmedEmail) => {
                                    setVerifiedEmail(confirmedEmail);
                                    setStep(2);
                                }}
                                onFixEmail={() => {
                                    setErrors({});
                                    setStep(0);
                                }}
                            />
                        ) : step === 2 ? (
                            <form onSubmit={handleStep3Next} noValidate>
                                <div className="reg-panel__head">
                                    <h2 className="reg-step-title">FARM PROFILE</h2>
                                </div>

                                <div className="reg-field">
                                    <label htmlFor="farm-main_crops">Main Crops | Volunteer Focus</label>
                                    <input
                                        id="farm-main_crops"
                                        name="main_crops"
                                        type="text"
                                        placeholder="e.g., Rice transplanting, organic vegetables"
                                        value={data.main_crops}
                                        onChange={updateField}
                                        aria-invalid={!!errors.main_crops}
                                    />
                                    {errors.main_crops && (
                                        <p className="reg-error" role="alert">{errors.main_crops}</p>
                                    )}
                                </div>

                                <div className="reg-row">
                                    <div className="reg-field">
                                        <label htmlFor="farm-barangay">Barangay</label>
                                        <input
                                            id="farm-barangay"
                                            name="barangay"
                                            type="text"
                                            placeholder="Brgy. San Marcos"
                                            value={data.barangay}
                                            onChange={updateField}
                                            aria-invalid={!!errors.barangay}
                                        />
                                        {errors.barangay && (
                                            <p className="reg-error" role="alert">{errors.barangay}</p>
                                        )}
                                    </div>

                                    <div className="reg-field">
                                        <label htmlFor="farm-max_students">Max Students per Day</label>
                                        <input
                                            id="farm-max_students"
                                            name="max_students"
                                            type="number"
                                            min={1}
                                            max={30}
                                            value={data.max_students}
                                            onChange={updateField}
                                        />
                                    </div>
                                </div>

                                <div className="reg-panel__head reg-panel__head--spaced">
                                    <h2 className="reg-step-title">EMERGENCY & MEDICAL READINESS</h2>
                                </div>

                                <div className="reg-row">
                                    <div className="reg-field">
                                        <label htmlFor="farm-safety_lead_name">On-site Safety Supervisor</label>
                                        <input
                                            id="farm-safety_lead_name"
                                            name="safety_lead_name"
                                            type="text"
                                            placeholder="Maria Reyes"
                                            value={data.safety_lead_name}
                                            onChange={updateField}
                                            aria-invalid={!!errors.safety_lead_name}
                                        />
                                        {errors.safety_lead_name && (
                                            <p className="reg-error" role="alert">{errors.safety_lead_name}</p>
                                        )}
                                    </div>

                                    <div className="reg-field">
                                        <label htmlFor="farm-emergency_phone">Emergency Mobile Number</label>
                                        <input
                                            id="farm-emergency_phone"
                                            name="emergency_phone"
                                            type="tel"
                                            placeholder="0918 765 4321"
                                            value={data.emergency_phone}
                                            onChange={updateField}
                                            aria-invalid={!!errors.emergency_phone}
                                        />
                                        {errors.emergency_phone && (
                                            <p className="reg-error" role="alert">{errors.emergency_phone}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="reg-row">
                                    <div className="reg-field">
                                        <label htmlFor="farm-nearest_health_center">
                                            Nearest Barangay Hospital/Health Center
                                        </label>
                                        <input
                                            id="farm-nearest_health_center"
                                            name="nearest_health_center"
                                            type="text"
                                            placeholder="San Pablo District Hospital"
                                            value={data.nearest_health_center}
                                            onChange={updateField}
                                            aria-invalid={!!errors.nearest_health_center}
                                        />
                                        {errors.nearest_health_center && (
                                            <p className="reg-error" role="alert">{errors.nearest_health_center}</p>
                                        )}
                                    </div>

                                    <div className="reg-field">
                                        <label htmlFor="farm-travel_time_minutes">Travel Time (in minutes)</label>
                                        <input
                                            id="farm-travel_time_minutes"
                                            name="travel_time_minutes"
                                            type="number"
                                            min={1}
                                            placeholder="10"
                                            value={data.travel_time_minutes}
                                            onChange={updateField}
                                            aria-invalid={!!errors.travel_time_minutes}
                                        />
                                        {errors.travel_time_minutes && (
                                            <p className="reg-error" role="alert">{errors.travel_time_minutes}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="reg-actions reg-actions--between">
                                    <CtaButton
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        direction="left"
                                        onClick={() => {
                                            setErrors({});
                                            setStep(0);
                                        }}
                                    >
                                        Back
                                    </CtaButton>
                                    <CtaButton type="submit" size="sm">
                                        Next: Safety Standards
                                    </CtaButton>
                                </div>
                            </form>
                        ) : (
                            <form onSubmit={handleFinalSubmit} noValidate>
                                <div className="reg-panel__head">
                                    <h2 className="reg-step-title">STUDENT SAFETY STANDARDS</h2>
                                    <span className="safety-meter">
                                        {confirmedCount} / {SAFETY_STANDARDS.length} CONFIRMED
                                    </span>
                                </div>

                                <div className="safety-cards">
                                    {SAFETY_STANDARDS.map((item, idx) => {
                                        const checked = data[item.name];
                                        return (
                                            <label
                                                key={item.name}
                                                className={"safety-card" + (checked ? " is-checked" : "")}
                                            >
                                                <input
                                                    type="checkbox"
                                                    name={item.name}
                                                    checked={checked}
                                                    onChange={updateField}
                                                />
                                                <span className="safety-card__badge" aria-hidden="true">
                                                    {checked ? "✓" : `0${idx + 1}`}
                                                </span>
                                                <span className="safety-card__body">
                                                    <span className="safety-card__top">
                                                        <strong>{item.title}</strong>
                                                        <span className="why__tag">{item.tag}</span>
                                                    </span>
                                                    <span className="safety-card__desc">{item.desc}</span>
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                                {errors.safety && (
                                    <p className="reg-error" role="alert">{errors.safety}</p>
                                )}

                                <div className="reg-row reg-row--spaced">
                                    <div className="reg-field">
                                        <label htmlFor="farm-hazard_notes">
                                            Terrain/Hazard Notes for Students (Optional)
                                        </label>
                                        <input
                                            id="farm-hazard_notes"
                                            name="hazard_notes"
                                            type="text"
                                            placeholder="e.g., Muddy paddies, bring boots; uneven hillside paths"
                                            value={data.hazard_notes}
                                            onChange={updateField}
                                        />
                                    </div>

                                    <div className="reg-field">
                                        <label htmlFor="farm-barangay_or_da_ref">
                                            Barangay/DA/RSBSA ref. no. (Optional)
                                        </label>
                                        <input
                                            id="farm-barangay_or_da_ref"
                                            name="barangay_or_da_ref"
                                            type="text"
                                            placeholder="Speeds up farm verification"
                                            value={data.barangay_or_da_ref}
                                            onChange={updateField}
                                        />
                                    </div>
                                </div>

                                {errors.form && (
                                    <p className="reg-error" role="alert">{errors.form}</p>
                                )}

                                <div className="reg-actions reg-actions--between">
                                    <CtaButton
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        direction="left"
                                        onClick={() => {
                                            setErrors({});
                                            setStep(2);
                                        }}
                                        disabled={busy}
                                    >
                                        Back
                                    </CtaButton>
                                    <CtaButton type="submit" size="sm" disabled={busy}>
                                        {busy ? "Submitting…" : "Submit Profile for Review"}
                                    </CtaButton>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </Section>
    );
}