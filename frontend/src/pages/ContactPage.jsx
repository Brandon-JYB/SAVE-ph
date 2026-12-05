import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";

/*  ---------- COMPONENTS/LAYOUT ----------  */
import Section from "../components/layout/Section";

/*  ---------- COMPONENTS/MOTION ----------  */
import ScopeTransition from "../components/motion/ScopeTransition";
import TabSelect from "../components/motion/TabSelect";

/*  ---------- COMPONENTS/FORMS ----------  */
import VolunteerRegisterForm from "./forms/VolunteerRegisterForm";
import FeedbackForm from "./forms/FeedbackForm";
import InquiryForm from "./forms/InquiryForm";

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

const HEADER_VARIANTS = {
    initial: { opacity: 0, y: 10 },
    animate: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
    },
    exit: {
        opacity: 0,
        y: -8,
        transition: { duration: 0.16, ease: [0.4, 0, 1, 1] },
    },
};

export default function ContactPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const requestedMode = searchParams.get("mode");
    const isVerifiedReturn = searchParams.get("verified") === "1";
    const refCode = searchParams.get("ref") || "";
    const isValidMode = MODES.some((m) => m.id === requestedMode);

    const [mode, setMode] = useState(() =>
        isValidMode ? requestedMode : "register"
    );

    useEffect(() => {
        if (isValidMode) {
            setMode(requestedMode);
        }
    }, [requestedMode, isValidMode]);

    function handleModeChange(nextMode) {
        setMode(nextMode);
        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.set("mode", nextMode);
                next.delete("verified");
                next.delete("ref");
                return next;
            },
            { replace: true }
        );
    }

    const current = MODES.find((m) => m.id === mode);

    return (
        <Section id="Contact" tone="dark">
            <div className="reg">
                <header className="reg-header">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={current.id}
                            variants={HEADER_VARIANTS}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                        >
                            <p className="reg-eyebrow">{current.eyebrow}</p>
                            <h1>{current.title}</h1>
                            <p className="reg-lede">{current.lede}</p>
                        </motion.div>
                    </AnimatePresence>
                </header>

                <TabSelect
                    layoutId="contact-mode-pill"
                    items={MODES}
                    activeId={mode}
                    onSelect={handleModeChange}
                    ariaLabel="What would you like to do?"
                    className="reg-modes"
                    tabClassName="reg-mode"
                    labelClassName="reg-mode__label"
                    indicatorClassName="reg-modes__indicator"
                />

                <div className="reg-card">
                    <ScopeTransition activeKey={mode}>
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
                    </ScopeTransition>
                </div>
            </div>
        </Section>
    );
}