import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "motion/react";

/*  ---------- COMPONENTS/LAYOUT ----------  */
import Section from "../components/layout/Section";

/*  ---------- COMPONENTS/LANDING ----------  */
import WhyCarousel from "../components/landing/WhyCarousel";
import ProcessSteps from "../components/landing/ProcessSteps";
import PredictionTeaser from "../components/landing/PredictionTeaser";
import FaqList from "../components/landing/FaqList";

/*  ---------- IMAGES ----------  */
import homeBg from "../images/home-bg.png";
import aboutImg2 from "../images/about-img-2.jpg";
import aboutImg3 from "../images/about-img-3.jpg";

/*  ---------- SVG ----------  */
import ArrowCircleIcon from "../svg/ArrowCircleIcon";

const HERO_TITLE_LINES = ["SUPPORTING AGRICULTURE", "VOLUNTEER ENGAGEMENT"];

const ABOUT_METRICS = [
    { value: "2-Way", label: "Student & Farm Portal" },
    { value: "5-Pt", label: "Safety-Vetted Farms" },
    { value: "AI", label: "Crop & Rainfall Insights" },
];

const ECOSYSTEM_TRACKS = [
    {
        audience: "FOR STUDENTS",
        title: "Hands-On Field Immersion",
        desc: "Browse safety-reviewed farms by crop and province, view live daily capacity slots, and join supervised planting or harvest shifts.",
        points: [
            "Filter farms by crop focus & live slot counts",
            "On-site orientation & zero heavy machinery",
            "Verified volunteer match & reference code",
        ],
        ctaLabel: "Join as a Volunteer",
        to: "/contact",
    },
    {
        audience: "FOR FARMERS",
        title: "Extra Hands & Crop Analytics",
        desc: "Onboard your farm with custom daily student limits and emergency contacts, then unlock regional quarterly yield and rainfall outlooks.",
        points: [
            "Set your own max students per day",
            "5-standard SavePH safety review before hosting",
            "Quarterly AI crop & weather predictions",
        ],
        ctaLabel: "Register Your Farm",
        to: "/farmer-signup",
    },
];

const CORE_PILLARS = [
    {
        num: "01",
        title: "Volunteer Mobilization",
        desc: "Connecting college students across schools with local agricultural communities.",
    },
    {
        num: "02",
        title: "Safety-First Vetting",
        desc: "Coordinator-verified hydration, shade, first aid, and tool briefings on every site.",
    },
    {
        num: "03",
        title: "AI Predictive Analytics",
        desc: "Data-backed regional yield and rainfall forecasts to guide planting decisions.",
    },
    {
        num: "04",
        title: "Crop Optimization",
        desc: "Pairing youth labor during peak seasons with smarter long-term farm planning.",
    },
];

function LandingPage() {
    const { scrollYProgress } = useScroll();
    const heroRef = useRef(null);
    const { scrollYProgress: heroScroll } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"],
    });
    const heroBgY = useTransform(heroScroll, [0, 1], [0, 140]);
    const collageRef = useRef(null);
    const { scrollYProgress: collageScroll } = useScroll({
        target: collageRef,
        offset: ["start end", "end start"],
    });
    const insetY = useTransform(collageScroll, [0, 1], [24, -24]);

    return (
        <>
            <motion.div
                className="scroll-progress"
                style={{ scaleX: scrollYProgress }}
                aria-hidden="true"
            />
            {/*  ---------- HOME ----------  */}
            <section id="Home" ref={heroRef}>
                <div className="hero__content">
                    <h1 className="hero__title">
                        {HERO_TITLE_LINES.map((line) => (
                            <span className="hero__line" key={line}>
                                {line}
                            </span>
                        ))}
                    </h1>

                    <p className="hero__text">
                        Immerse yourself in the daily realities of Philippine agriculture to understand, appreciate, and actively sustain the future of food production.
                    </p>

                    <Link className="cta-btn" to="/contact">
                        <span className="cta-btn__text">Get Involved</span>
                        <ArrowCircleIcon className="cta-btn__icon" />
                    </Link>
                </div>

                <motion.div className="home-image" style={{ y: heroBgY }}>
                    <img src={homeBg} alt="" />
                </motion.div>
            </section>
            
            {/*  ---------- ABOUT INFO ----------  */}
            <Section id="About" tone="mint" watermark="ABOUT">
                <div className="program-header">
                    <span className="subtitle">youth action meets smart farming</span>
                    <h2>OUR PROGRAM</h2>
                    <p>sustaining Philippine agriculture from the ground up</p>
                </div>

                <div className="about-layout">
                    <div className="about-hero">
                        <article className="about-hero__card">
                            <div className="about-hero__top">
                                <span className="bento__label">THE MISSION</span>
                                <h3 className="about-hero__heading">
                                    BRIDGING COLLEGE YOUTH WITH VETTED LOCAL FARMS.
                                </h3>
                                <p className="about-hero__text">
                                    SavePH connects college students with safety-reviewed Philippine farms for hands-on planting and harvest days—giving youth real field immersion while equipping local farmers with scheduled volunteer support and AI-driven regional crop outlooks.
                                </p>
                            </div>

                            <dl className="about-hero__metrics">
                                {ABOUT_METRICS.map((metric) => (
                                    <div className="about-hero__metric" key={metric.label}>
                                        <dd>{metric.value}</dd>
                                        <dt>{metric.label}</dt>
                                    </div>
                                ))}
                            </dl>
                        </article>

                        <div className="about-collage" ref={collageRef}>
                            <figure className="about-collage__main">
                                <img
                                    src={aboutImg3}
                                    alt="A smiling farmer holding freshly harvested rice"
                                />
                                <figcaption className="bento__chip">VETTED FARMS</figcaption>
                            </figure>

                            <motion.figure
                                className="about-collage__inset"
                                style={{ y: insetY }}
                            >
                                <img
                                    src={aboutImg2}
                                    alt="A volunteer planting a seedling in sunlit soil"
                                />
                                <figcaption className="bento__chip">HANDS-ON</figcaption>
                            </motion.figure>
                        </div>
                    </div>

                    <div className="about-tracks">
                        {ECOSYSTEM_TRACKS.map((track) => (
                            <article className="about-track" key={track.audience}>
                                <div className="about-track__head">
                                    <span className="about-track__badge">{track.audience}</span>
                                    <h3 className="about-track__title">{track.title}</h3>
                                    <p className="about-track__desc">{track.desc}</p>
                                </div>

                                <ul className="about-track__list">
                                    {track.points.map((point) => (
                                        <li key={point}>{point}</li>
                                    ))}
                                </ul>
                            </article>
                        ))}
                    </div>

                    <div className="about-pillars">
                        {CORE_PILLARS.map((pillar) => (
                            <div className="about-pillar" key={pillar.num}>
                                <span className="about-pillar__num">{pillar.num}</span>
                                <h4 className="about-pillar__title">{pillar.title}</h4>
                                <p className="about-pillar__desc">{pillar.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </Section>

            {/*  ---------- ABOUT WHY ----------  */}
            <Section id="WhyDoIt" tone="dark" watermark="GROW">
                <div className="why-do-it-header">
                    <span className="subtitle">why do it?</span>
                    <h2>YOUR COMMUNITY NEEDS YOU</h2>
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

                        <Link to="/farmer-signup" className="cta-btn farmer-call__btn">
                            <span className="cta-btn__text">Register Your Farm</span>
                            <ArrowCircleIcon className="cta-btn__icon" />
                        </Link>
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
                    <h2>DIGGING DEEPER IN THE FIELD</h2>
                    <p>a couple questions you might have</p>
                </div>

                <FaqList />
            </Section>

            {/*  ---------- AI OPTIMIZATION ----------  */}
            <Section id="Discover" tone="dark" watermark="REAP">
                <div className="ai-header">
                    <span className="subtitle">check out our predictions!</span>
                    <h2>NEXT GENERATION OF CROPS</h2>
                    <p>analytics meets crop optimization</p>
                </div>

                <PredictionTeaser />
            </Section>
        </>
    );
}
export default LandingPage;
