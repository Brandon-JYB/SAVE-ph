import { motion, useScroll } from "motion/react";

/*  ---------- COMPONENTS/ACTIONS ----------  */
import CtaButton from "../components/actions/CtaButton";

/*  ---------- COMPONENTS/LAYOUT ----------  */
import Section from "../components/layout/Section";

/*  ---------- COMPONENTS/LANDING ----------  */
import HeroSection from "./landing/HeroSection";
import About from "./landing/About";
import WhyCarousel from "./landing/WhyCarousel";
import ProcessSteps from "./landing/ProcessSteps";
import PredictionTeaser from "./landing/PredictionTeaser";
import FaqList from "./landing/FaqList";

function LandingPage() {
    const { scrollYProgress } = useScroll();

    return (
        <>
            <motion.div
                className="scroll-progress"
                style={{ scaleX: scrollYProgress }}
                aria-hidden="true"
            />

            {/*  ---------- HOME ----------  */}
            <HeroSection />

            {/*  ---------- ABOUT INFO ----------  */}
            <About />

            {/*  ---------- ABOUT WHY ----------  */}
            <Section id="WhyDoIt" tone="dark" watermark="GROW">
                <div className="why-do-it-header">
                    <span className="subtitle">why do it?</span>
                    <h2>
                        YOUR COMMUNITY <br className="desktop-br" />
                        <span className="heading-nowrap">NEEDS YOU</span>
                    </h2>
                    <p>that is more than enough reason</p>
                </div>

                <WhyCarousel />
            </Section>

            {/*  ---------- HOW TO VOLUNTEER ----------  */}
            <Section id="Process" tone="light" watermark="JOIN">
                <div className="process-header">
                    <span className="subtitle">how do i sign up?</span>
                    <h2>THE WHOLE PROCESS</h2>
                    <p>join the force in a few simple steps</p>
                </div>

                <ProcessSteps />
            </Section>

            {/*  ---------- REGISTER FARM ----------  */}
            <Section id="Farmers" tone="dark" watermark="FARM">
                <div className="farmer-header">
                    <span className="subtitle">own a local farm?</span>
                    <h2>HOST STUDENT VOLUNTEERS</h2>
                    <p>cultivating stronger harvests together</p>
                </div>

                <div className="farmer-call">
                    <div className="farmer-call__copy">
                        <span className="farmer-call__badge">PARTNER PROGRAM</span>
                        <p>
                            Partner with SavePH to welcome safety-vetted college volunteers for planting and harvest seasons, plus unlock quarterly AI crop insights for your region.
                        </p>

                        <CtaButton to="/farmer-signup" className="farmer-call__btn">
                            Register Your Farm
                        </CtaButton>
                    </div>

                    <div className="farmer-call__card">
                        <div className="farmer-call__card-head">
                            <span className="bento__label">PARTNER ONBOARDING</span>
                            <span className="farmer-call__chip">HOST PERKS</span>
                        </div>

                        <ul className="farmer-call__perks">
                            <li className="farmer-call__perk">
                                <span className="farmer-call__num" aria-hidden="true">1</span>
                                <div>
                                    <strong>Extra Hands</strong>
                                    <span>Scheduled student groups matched to your farm's daily capacity.</span>
                                </div>
                            </li>
                            <li className="farmer-call__perk">
                                <span className="farmer-call__num" aria-hidden="true">2</span>
                                <div>
                                    <strong>Safety-First</strong>
                                    <span>Clear boundaries: zero heavy machinery or chemical handling.</span>
                                </div>
                            </li>
                            <li className="farmer-call__perk">
                                <span className="farmer-call__num" aria-hidden="true">3</span>
                                <div>
                                    <strong>Crop Analytics</strong>
                                    <span>Regional quarterly price and rainfall outlooks.</span>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </Section>

            {/*  ---------- QUESTIONS ----------  */}
            <Section id="Questions" tone="mint" watermark="ASK">
                <div className="faq-header">
                    <span className="subtitle">you might be wondering...</span>
                    <h2>
                        DIGGING DEEPER <br className="desktop-br" />
                        <span className="heading-nowrap">IN THE FIELD</span>
                    </h2>
                    <p>a couple questions you might have</p>
                </div>

                <FaqList />
            </Section>

            {/*  ---------- AI OPTIMIZATION ----------  */}
            <Section id="Discover" tone="dark" watermark="REAP">
                <div className="ai-header">
                    <span className="subtitle">check out our predictions!</span>
                    <h2>
                        NEXT GENERATION <br className="desktop-br" />
                        <span className="heading-nowrap">OF CROPS</span>
                    </h2>
                    <p>analytics meets crop optimization</p>
                </div>

                <PredictionTeaser />
            </Section>
        </>
    );
}

export default LandingPage;