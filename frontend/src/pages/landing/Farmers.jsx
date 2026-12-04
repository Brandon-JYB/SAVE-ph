import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

/*  ---------- COMPONENTS/ACTIONS ----------  */
import CtaButton from "../../components/actions/CtaButton";

/*  ---------- COMPONENTS/LAYOUT ----------  */
import Section from "../../components/layout/Section";

const FARMER_PERKS = [
    {
        num: "01",
        tag: "CAPACITY",
        title: "Extra Hands on Schedule",
        desc: "Youth volunteers matched to your chosen dates and daily headcount limit.",
    },
    {
        num: "02",
        tag: "BOUNDARIES",
        title: "Clear Field Guidelines",
        desc: "Supervised planting and harvest tasks with zero heavy machinery or chemical handling.",
    },
    {
        num: "03",
        tag: "COORDINATION",
        title: "Simple Sign-Up Flow",
        desc: "We verify volunteer registrations and send confirmation codes ahead of shift day.",
    },
];

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPRING_SNAPPY = { type: "spring", stiffness: 420, damping: 28 };

export default function Farmers() {
    const [activePerk, setActivePerk] = useState(0);
    const prefersReducedMotion = useReducedMotion();

    return (
        <Section id="Farmers" tone="dark" watermark="FARM">
            <div className="farmer-header">
                <span className="subtitle">own a local farm?</span>
                <h2>HOST YOUTH VOLUNTEERS</h2>
                <p>cultivating stronger harvests together</p>
            </div>

            <div className="farmer-call">
                <motion.div
                    className="farmer-call__copy"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, ease: EASE_OUT }}
                >
                    <span className="farmer-call__badge">PARTNER PROGRAM</span>

                    <h3 className="farmer-call__title">
                        Extra hands during peak planting &amp; harvest days.
                    </h3>

                    <p className="farmer-call__desc">
                        Partner with SavePH to welcome youth volunteers matched to your schedule. You set your available dates and daily volunteer limits—we handle sign-ups and confirmations.
                    </p>

                    <div className="farmer-call__highlights" aria-label="Program highlights">
                        <div className="farmer-call__stat">
                            <strong>Custom</strong>
                            <span>Daily Volunteer Cap</span>
                        </div>
                        <div className="farmer-call__stat">
                            <strong>Safe Check</strong>
                            <span>Before Hosting Shifts</span>
                        </div>
                    </div>

                    <CtaButton to="/farmer-signup" className="farmer-call__btn">
                        Register Your Farm
                    </CtaButton>
                </motion.div>

                <motion.div
                    className="farmer-call__card"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT }}
                >
                    <div className="farmer-call__card-head">
                        <div>
                            <span className="bento__label">PARTNER ONBOARDING</span>
                            <h3 className="farmer-call__card-title">Why Farms Join</h3>
                        </div>
                        <span className="farmer-call__chip">HOST PERKS</span>
                    </div>

                    <ul className="farmer-call__perks">
                        {FARMER_PERKS.map((perk, index) => {
                            const isActive = activePerk === index;

                            return (
                                <motion.li
                                    key={perk.num}
                                    className={`farmer-call__perk${isActive ? " is-active" : ""}`}
                                    onMouseEnter={() => setActivePerk(index)}
                                    onClick={() => setActivePerk(index)}
                                    whileHover={prefersReducedMotion ? undefined : { x: 4 }}
                                    transition={SPRING_SNAPPY}
                                >
                                    <span className="farmer-call__num" aria-hidden="true">
                                        {perk.num}
                                    </span>

                                    <div className="farmer-call__perk-body">
                                        <div className="farmer-call__perk-top">
                                            <strong>{perk.title}</strong>
                                            <span className="farmer-call__tag">{perk.tag}</span>
                                        </div>
                                        <span>{perk.desc}</span>
                                    </div>
                                </motion.li>
                            );
                        })}
                    </ul>

                    <div className="farmer-call__card-foot">
                        <span className="farmer-call__foot-dot" aria-hidden="true" />
                        <span>Free to list · Flexible shift dates</span>
                    </div>
                </motion.div>
            </div>
        </Section>
    );
}