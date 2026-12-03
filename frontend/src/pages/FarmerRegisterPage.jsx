import { supabase } from "../lib/supabase";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

/*  ---------- COMPONENTS ----------  */
import Section from "../components/layout/Section";
import PrivacyNotice from "./forms/PrivacyNotice";
import VerifyEmailForm from "./forms/VerifyEmailForm";

/*  ---------- SVG ----------  */
import ArrowCircleIcon from "../svg/ArrowCircleIcon";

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
    fullName: "",
    phone: "",
    email: "",
    farmName: "",
    municipality: "",
    privacyAgreed: false,

    /* Step 3: Farm & Emergency */
    focus: "",
    barangay: "",
    maxStudents: "5",
    safetyLeadName: "",
    safetyLeadPhone: "",
    nearestClinic: "",
    clinicMinutes: "",

    /* Step 4: Safety Standards */
    hasPotableWater: false,
    hasShadedRest: false,
    hasFirstAidKit: false,
    commitsSafetyBriefing: false,
    noHazardousTasks: false,
    terrainNotes: "",
    barangayOrDaRef: "",
};

export default function FarmerRegisterPage() {
    const [searchParams] = useSearchParams();
    const requestedStep = Number(searchParams.get("step"));

    const [data, setData] = useState(() => ({
        ...INITIAL_DATA,
        farmName: searchParams.get("farm") || "",
    }));
    const [step, setStep] = useState(0);
    const [verifiedEmail, setVerifiedEmail] = useState("");
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    // Mirrors FarmRegistrationPage's session check without blocking Steps 1 & 2
    useEffect(() => {
        let alive = true;

        async function restoreVerifiedSession() {
            const { data: { session } } = await supabase.auth.getSession();
            if (!alive || !session?.user?.email) return;

            const meta = session.user.user_metadata || {};
            setVerifiedEmail(session.user.email);
            setData((prev) => ({
                ...prev,
                email: prev.email || session.user.email,
                fullName: prev.fullName || meta.full_name || "",
                phone: prev.phone || meta.phone || "",
                farmName: prev.farmName || meta.farm_name || "",
                municipality: prev.municipality || meta.municipality || "",
            }));

            if (requestedStep >= 3 && requestedStep <= 4) {
                setStep(requestedStep - 1);
            }
        }

        restoreVerifiedSession();
        return () => {
            alive = false;
        };
    }, [requestedStep]);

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
        if (!data.fullName.trim()) {
            next.fullName = "Enter the farm owner or manager's full name.";
        }
        const digitsOnly = data.phone.replace(/[\s-]/g, "");
        if (!/^(\+63|0)?9\d{9}$/.test(digitsOnly)) {
            next.phone = "Enter a valid mobile number, like 0917 123 4567.";
        }
        if (!/^\S+@\S+\.\S+$/.test(data.email)) {
            next.email = "Enter a valid email address.";
        }
        if (!data.farmName.trim()) {
            next.farmName = "Enter your farm's official name.";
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
        if (!data.focus.trim()) {
            next.focus = "List your main crops or volunteer activities.";
        }
        if (!data.barangay.trim()) {
            next.barangay = "Enter your barangay.";
        }
        if (!data.safetyLeadName.trim()) {
            next.safetyLeadName = "Enter the on-site safety supervisor's name.";
        }
        const digitsOnly = data.safetyLeadPhone.replace(/[\s-]/g, "");
        if (!/^(\+63|0)?9\d{9}$/.test(digitsOnly)) {
            next.safetyLeadPhone = "Enter a valid mobile number for emergencies.";
        }
        if (!data.nearestClinic.trim()) {
            next.nearestClinic = "Enter the nearest health center or hospital.";
        }
        if (!data.clinicMinutes || Number(data.clinicMinutes) < 1) {
            next.clinicMinutes = "Enter estimated travel time in minutes.";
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

        if (isCurrentEmailVerified) {
            setErrors({});
            setStep(2);
            return;
        }

        setBusy(true);
        try {
            const normalizedEmail = data.email.trim().toLowerCase();
            const { error } = await supabase.auth.signInWithOtp({
                email: normalizedEmail,
                options: {
                    shouldCreateUser: true,
                    data: {
                        role: "farmer",
                        full_name: data.fullName,
                        phone: data.phone,
                        farm_name: data.farmName,
                        municipality: data.municipality,
                    },
                },
            });
            if (error) throw error;

            setErrors({});
            setStep(1);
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

        setBusy(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                setErrors({
                    form: "Your verification session expired. Please verify your email again.",
                });
                setVerifiedEmail("");
                setStep(1);
                return;
            }

            // TODO: Wire to FastAPI unified farmer & farm registration endpoint (pass session.access_token)
            await new Promise((resolve) => setTimeout(resolve, 500));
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
                                    Thank you, <strong>{data.fullName}</strong>! SavePH coordinators
                                    will review <strong>{data.farmName}</strong>'s emergency contacts
                                    and {SAFETY_STANDARDS.length}/{SAFETY_STANDARDS.length} safety
                                    standards before opening student volunteer slots.
                                </p>
                                <div className="reg-actions reg-actions--center">
                                    <Link to="/" className="cta-btn reg-cta-submit">
                                        <span className="cta-btn__text">Back to Home</span>
                                        <ArrowCircleIcon className="cta-btn__icon" />
                                    </Link>
                                </div>
                            </div>
                        ) : step === 0 ? (
                            <form onSubmit={handleStep1Next} noValidate>
                                <div className="reg-panel__head">
                                    <h2 className="reg-step-title">OWNER & FARM CONTACT</h2>
                                </div>

                                <div className="reg-row">
                                    <div className="reg-field">
                                        <label htmlFor="farmer-fullName">Owner/Manager Full Name</label>
                                        <input
                                            id="farmer-fullName"
                                            name="fullName"
                                            type="text"
                                            autoComplete="name"
                                            placeholder="Juan Dela Cruz"
                                            value={data.fullName}
                                            onChange={updateField}
                                            aria-invalid={!!errors.fullName}
                                        />
                                        {errors.fullName && (
                                            <p className="reg-error" role="alert">{errors.fullName}</p>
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
                                        <label htmlFor="farmer-farmName">Farm Name</label>
                                        <input
                                            id="farmer-farmName"
                                            name="farmName"
                                            type="text"
                                            placeholder="San Pablo Highland Organic Farm"
                                            value={data.farmName}
                                            onChange={updateField}
                                            aria-invalid={!!errors.farmName}
                                        />
                                        {errors.farmName && (
                                            <p className="reg-error" role="alert">{errors.farmName}</p>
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
                                    <button
                                        type="submit"
                                        className="cta-btn reg-cta-submit"
                                        disabled={busy}
                                    >
                                        <span className="cta-btn__text">
                                            {busy
                                                ? "Sending code…"
                                                : isCurrentEmailVerified
                                                    ? "Next: Farm & Emergency"
                                                    : "Verify Email"}
                                        </span>
                                        <ArrowCircleIcon className="cta-btn__icon" />
                                    </button>
                                </div>
                            </form>
                        ) : step === 1 ? (
                            <VerifyEmailForm
                                email={data.email}
                                role="farmer"
                                resendMeta={{
                                    role: "farmer",
                                    full_name: data.fullName,
                                    phone: data.phone,
                                    farm_name: data.farmName,
                                    municipality: data.municipality,
                                }}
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
                                    <label htmlFor="farm-focus">Main Crops | Volunteer Focus</label>
                                    <input
                                        id="farm-focus"
                                        name="focus"
                                        type="text"
                                        placeholder="e.g., Rice transplanting, organic vegetables"
                                        value={data.focus}
                                        onChange={updateField}
                                        aria-invalid={!!errors.focus}
                                    />
                                    {errors.focus && (
                                        <p className="reg-error" role="alert">{errors.focus}</p>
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
                                        <label htmlFor="farm-maxStudents">Max Students per Day</label>
                                        <input
                                            id="farm-maxStudents"
                                            name="maxStudents"
                                            type="number"
                                            min={1}
                                            max={30}
                                            value={data.maxStudents}
                                            onChange={updateField}
                                        />
                                    </div>
                                </div>

                                <div className="reg-panel__head reg-panel__head--spaced">
                                    <h2 className="reg-step-title">EMERGENCY & MEDICAL READINESS</h2>
                                </div>

                                <div className="reg-row">
                                    <div className="reg-field">
                                        <label htmlFor="farm-safetyLeadName">On-site Safety Supervisor</label>
                                        <input
                                            id="farm-safetyLeadName"
                                            name="safetyLeadName"
                                            type="text"
                                            placeholder="Maria Reyes"
                                            value={data.safetyLeadName}
                                            onChange={updateField}
                                            aria-invalid={!!errors.safetyLeadName}
                                        />
                                        {errors.safetyLeadName && (
                                            <p className="reg-error" role="alert">{errors.safetyLeadName}</p>
                                        )}
                                    </div>

                                    <div className="reg-field">
                                        <label htmlFor="farm-safetyLeadPhone">Emergency Mobile Number</label>
                                        <input
                                            id="farm-safetyLeadPhone"
                                            name="safetyLeadPhone"
                                            type="tel"
                                            placeholder="0918 765 4321"
                                            value={data.safetyLeadPhone}
                                            onChange={updateField}
                                            aria-invalid={!!errors.safetyLeadPhone}
                                        />
                                        {errors.safetyLeadPhone && (
                                            <p className="reg-error" role="alert">{errors.safetyLeadPhone}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="reg-row">
                                    <div className="reg-field">
                                        <label htmlFor="farm-nearestClinic">
                                            Nearest Barangay Hospital/Health Center
                                        </label>
                                        <input
                                            id="farm-nearestClinic"
                                            name="nearestClinic"
                                            type="text"
                                            placeholder="San Pablo District Hospital"
                                            value={data.nearestClinic}
                                            onChange={updateField}
                                            aria-invalid={!!errors.nearestClinic}
                                        />
                                        {errors.nearestClinic && (
                                            <p className="reg-error" role="alert">{errors.nearestClinic}</p>
                                        )}
                                    </div>

                                    <div className="reg-field">
                                        <label htmlFor="farm-clinicMinutes">Travel Time (in minutes)</label>
                                        <input
                                            id="farm-clinicMinutes"
                                            name="clinicMinutes"
                                            type="number"
                                            min={1}
                                            placeholder="10"
                                            value={data.clinicMinutes}
                                            onChange={updateField}
                                            aria-invalid={!!errors.clinicMinutes}
                                        />
                                        {errors.clinicMinutes && (
                                            <p className="reg-error" role="alert">{errors.clinicMinutes}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="reg-actions reg-actions--between">
                                    <button
                                        type="button"
                                        className="reg-btn reg-btn--ghost"
                                        onClick={() => {
                                            setErrors({});
                                            setStep(0);
                                        }}
                                    >
                                        Back
                                    </button>
                                    <button type="submit" className="cta-btn reg-cta-submit">
                                        <span className="cta-btn__text">Next: Safety Standards</span>
                                        <ArrowCircleIcon className="cta-btn__icon" />
                                    </button>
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
                                        <label htmlFor="farm-terrainNotes">
                                            Terrain/Hazard Notes for Students (Optional)
                                        </label>
                                        <input
                                            id="farm-terrainNotes"
                                            name="terrainNotes"
                                            type="text"
                                            placeholder="e.g., Muddy paddies, bring boots; uneven hillside paths"
                                            value={data.terrainNotes}
                                            onChange={updateField}
                                        />
                                    </div>

                                    <div className="reg-field">
                                        <label htmlFor="farm-barangayOrDaRef">
                                            Barangay/DA/RSBSA ref. no. (Optional)
                                        </label>
                                        <input
                                            id="farm-barangayOrDaRef"
                                            name="barangayOrDaRef"
                                            type="text"
                                            placeholder="Speeds up farm verification"
                                            value={data.barangayOrDaRef}
                                            onChange={updateField}
                                        />
                                    </div>
                                </div>

                                {errors.form && (
                                    <p className="reg-error" role="alert">{errors.form}</p>
                                )}

                                <div className="reg-actions reg-actions--between">
                                    <button
                                        type="button"
                                        className="reg-btn reg-btn--ghost"
                                        onClick={() => {
                                            setErrors({});
                                            setStep(2);
                                        }}
                                        disabled={busy}
                                    >
                                        Back
                                    </button>
                                    <button
                                        type="submit"
                                        className="cta-btn reg-cta-submit"
                                        disabled={busy}
                                    >
                                        <span className="cta-btn__text">
                                            {busy ? "Submitting…" : "Submit Farm for Review"}
                                        </span>
                                        <ArrowCircleIcon className="cta-btn__icon" />
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </Section>
    );
}