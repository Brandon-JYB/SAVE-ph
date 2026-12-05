import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

/*  ---------- COMPONENTS/ACTIONS ----------  */
import CtaButton from "../../components/actions/CtaButton";

/*  ---------- IMAGES ----------  */
import homeBg from "../../images/home-bg.webp";

const HERO_TITLE_LINES = ["SUPPORTING AGRICULTURE", "VOLUNTEER ENGAGEMENT"];

const HERO_CONTAINER = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.13,
            delayChildren: 0.2,
        },
    },
};

const HERO_ITEM = {
    hidden: { opacity: 0, y: 44 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            type: "spring",
            stiffness: 170,
            damping: 20,
            mass: 1,
        },
    },
};

export default function HeroSection() {
    const heroRef = useRef(null);
    const { scrollYProgress: heroScroll } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"],
    });
    const heroBgY = useTransform(heroScroll, [0, 1], [0, 140]);

    return (
        <section id="Home" ref={heroRef}>
            <motion.div
                className="hero__content"
                variants={HERO_CONTAINER}
                initial="hidden"
                animate="visible"
            >
                <h1 className="hero__title">
                    {HERO_TITLE_LINES.map((line) => (
                        <motion.span
                            className="hero__line"
                            key={line}
                            variants={HERO_ITEM}
                            style={{ display: "block" }}
                        >
                            {line}
                        </motion.span>
                    ))}
                </h1>

                <motion.p className="hero__text" variants={HERO_ITEM}>
                    Immerse yourself in the daily realities of Philippine agriculture to understand, appreciate, and actively sustain the future of food production.
                </motion.p>

                <motion.div variants={HERO_ITEM}>
                    <CtaButton to="/contact">Get Involved</CtaButton>
                </motion.div>
            </motion.div>

            <motion.div
                className="home-image"
                style={{ y: heroBgY }}
                initial={{ opacity: 0.2, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            >
                <img src={homeBg} alt="" />
            </motion.div>
        </section>
    );
}