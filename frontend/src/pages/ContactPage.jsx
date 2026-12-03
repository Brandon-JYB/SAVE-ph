import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

/*  ---------- COMPONENTS/ACTIONS ----------  */
import Checkbox from "../components/actions/Checkbox";

/*  ---------- COMPONENTS/LAYOUT ----------  */
import Section from "../components/layout/Section";

/*  ---------- COMPONENTS/FORMS ----------  */
import VolunteerRegisterForm from "../components/forms/VolunteerRegisterForm";
import FeedbackForm from "../components/forms/FeedbackForm";
import InquiryForm from "../components/forms/InquiryForm";

const MODES = [
    {
        id: "register",
        label: "Register",
        eyebrow: "ready to join?",
        title: "register here",
        lede: "five quick steps and you're matched with a farm",
    },
    {
        id: "feedback",
        label: "Feedback",
        eyebrow: "welcome back!",
        title: "feedback sharing",
        lede: "already volunteered with us? tell us how it went!",
    },
    {
        id: "inquiry",
        label: "Inquire",
        eyebrow: "not sure yet?",
        title: "ask us anything",
        lede: "need more details? send a question our way",
    },
];

export default function ContactPage() {
    const [searchParams] = useSearchParams();
    const requestedMode = searchParams.get("mode");
    const isVerifiedReturn = searchParams.get("verified") === "1";
    const refCode = searchParams.get("ref") || "";
    const isValidMode = MODES.some((m) => m.id === requestedMode);

    const [mode, setMode] = useState(isValidMode ? requestedMode : "register");
    const modesRef = useRef(null);
    const tabRefs = useRef({});
    const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

    useEffect(() => {
        if (isValidMode) setMode(requestedMode);
    }, [requestedMode, isValidMode]);

    useLayoutEffect(() => {
        const container = modesRef.current;
        const activeBtn = tabRefs.current[mode];
        if (!container || !activeBtn) return;

        const updateIndicator = () => {
            setIndicator((prev) => ({
                left: activeBtn.offsetLeft,
                width: activeBtn.offsetWidth,
                ready: prev.ready,
            }));
        };

        updateIndicator();

        const rafId = requestAnimationFrame(() => {
            setIndicator((prev) => (prev.ready ? prev : { ...prev, ready: true }));
        });

        const observer = new ResizeObserver(updateIndicator);
        observer.observe(container);
        observer.observe(activeBtn);

        return () => {
            cancelAnimationFrame(rafId);
            observer.disconnect();
        };
    }, [mode]);

    const current = MODES.find((m) => m.id === mode);

    return (
        <Section id="Contact" tone="dark">
            <div className="reg">
                <header className="reg-header">
                    <p className="reg-eyebrow">{current.eyebrow}</p>
                    <h1>{current.title}</h1>
                    <p className="reg-lede">{current.lede}</p>
                </header>

                <div
                    ref={modesRef}
                    className="reg-modes"
                    role="group"
                    aria-label="What would you like to do?"
                >
                    <span
                        className={"reg-modes__indicator" + (indicator.ready ? " is-ready" : "")}
                        aria-hidden="true"
                        style={{
                            width: `${indicator.width}px`,
                            transform: `translateX(${indicator.left}px)`,
                        }}
                    />
                    {MODES.map((m) => (
                        <button
                            key={m.id}
                            ref={(el) => {
                                tabRefs.current[m.id] = el;
                            }}
                            type="button"
                            className={"reg-mode" + (mode === m.id ? " is-active" : "")}
                            aria-pressed={mode === m.id}
                            onClick={() => setMode(m.id)}
                        >
                            {m.label}
                        </button>
                    ))}
                </div>

                <div className="reg-card">
                    {mode === "register" && (
                        <VolunteerRegisterForm
                            initialStep={isVerifiedReturn ? 3 : 0}
                            initialRef={refCode}
                            initialVerified={isVerifiedReturn}
                        />
                    )}
                    {mode === "feedback" && (
                        <div className="reg-panel">
                            <FeedbackForm />
                        </div>
                    )}
                    {mode === "inquiry" && (
                        <div className="reg-panel">
                            <InquiryForm />
                        </div>
                    )}
                </div>
            </div>
        </Section>
    );
}