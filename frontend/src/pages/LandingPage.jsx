import { motion, useScroll } from "motion/react";

/*  ---------- COMPONENTS/LAYOUT ----------  */
import Section from "../components/layout/Section";

/*  ---------- COMPONENTS/LANDING ----------  */
import HeroSection from "./landing/HeroSection";
import About from "./landing/About";
import Farmers from "./landing/Farmers";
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
                    <span className="subtitle">why it matters</span>
                    <h2>
                        agriculture <br className="desktop-br" />
                        <span className="heading-nowrap"> needs youth</span>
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
            <Farmers />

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