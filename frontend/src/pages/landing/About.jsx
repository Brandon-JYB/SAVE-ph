import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/*  ---------- COMPONENTS/LAYOUT ----------  */
import Section from "../../components/layout/Section";

/*  ---------- IMAGES ----------  */
import aboutImg2 from "../../images/about-img-2.jpg";
import aboutImg3 from "../../images/about-img-3.jpg";

const ABOUT_METRICS = [
    { value: "5 Steps", label: "Guided Sign-Up" },
    { value: "Live", label: "Daily Farm Slots" },
    { value: "100%", label: "Supervised Shifts" },
];

const COLLAGE_PHOTOS = [
    {
        src: aboutImg3,
        alt: "A smiling farmer holding freshly harvested rice",
        chip: "LOCAL FARMS",
    },
    {
        src: aboutImg2,
        alt: "A volunteer planting a seedling in sunlit soil",
        chip: "HANDS-ON",
    },
];

const ECOSYSTEM_TRACKS = [
    {
        audience: "FOR THE YOUTH",
        title: "Hands-On Field Immersion",
        desc: "Browse partner farms by crop and province, view live daily capacity slots, and join supervised planting or harvest shifts.",
        points: [
            "Filter farms by crop focus & live slot counts",
            "On-site orientation & zero heavy machinery",
            "Verified volunteer match & reference code",
        ],
    },
];

const CORE_PILLARS = [
    {
        num: "01",
        title: "Youth Mobilization",
        desc: "Connecting young people across communities with local agricultural farms.",
    },
    {
        num: "02",
        title: "Guided Field Shifts",
        desc: "On-site orientation, supervised tasks, and zero heavy machinery for every volunteer.",
    },
    {
        num: "03",
        title: "Live Slot Matching",
        desc: "Browse partner farms by province and crop focus, then lock in an open date.",
    },
    {
        num: "04",
        title: "Direct Coordination",
        desc: "Instant email verification, booking reference codes, and visit reminders.",
    },
];

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPRING_SNAPPY = { type: "spring", stiffness: 420, damping: 30 };

export default function About() {
    const [activePhoto, setActivePhoto] = useState(0);
    const prefersReducedMotion = useReducedMotion();

    const mainPhoto = COLLAGE_PHOTOS[activePhoto];
    const insetPhoto = COLLAGE_PHOTOS[(activePhoto + 1) % COLLAGE_PHOTOS.length];

    const revealProps = (delay = 0) =>
        prefersReducedMotion
            ? {}
            : {
                  initial: { opacity: 0, y: 18 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.2 },
                  transition: { duration: 0.45, delay, ease: EASE_OUT },
              };

    function swapPhoto() {
        setActivePhoto((prev) => (prev + 1) % COLLAGE_PHOTOS.length);
    }

    return (
        <Section id="About" tone="mint" watermark="ABOUT">
            <div className="program-header">
                <span className="subtitle">youth action meets local farming</span>
                <h2>OUR PROGRAM</h2>
                <p>sustaining Philippine agriculture from the ground up</p>
            </div>

            <div className="about-layout">
                <div className="about-hero">
                    <motion.article className="about-hero__card" {...revealProps(0)}>
                        <div className="about-hero__top">
                            <span className="bento__label">THE MISSION</span>
                            <h3 className="about-hero__heading">
                                BRIDGING FILIPINO YOUTH WITH LOCAL FARMS.
                            </h3>
                            <p className="about-hero__text">
                                SavePH connects young people with local Philippine farms for hands-on planting and harvest days—giving the youth real field immersion while supporting farming communities with scheduled volunteer help.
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
                    </motion.article>

                    <motion.div className="about-collage" {...revealProps(0.08)}>
                        <figure className="about-collage__main">
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.img
                                    key={mainPhoto.src}
                                    src={mainPhoto.src}
                                    alt={mainPhoto.alt}
                                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.04 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                                    transition={{ duration: 0.28, ease: EASE_OUT }}
                                />
                            </AnimatePresence>
                            <figcaption className="bento__chip">{mainPhoto.chip}</figcaption>
                        </figure>

                        <motion.button
                            type="button"
                            className="about-collage__inset"
                            onClick={swapPhoto}
                            aria-label={`Switch featured photo to ${insetPhoto.chip.toLowerCase()}`}
                            whileHover={prefersReducedMotion ? undefined : { scale: 1.05, y: -4 }}
                            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                            transition={SPRING_SNAPPY}
                        >
                            <img src={insetPhoto.src} alt="" />
                            <span className="bento__chip">{insetPhoto.chip}</span>
                        </motion.button>
                    </motion.div>
                </div>

                <div className="about-tracks">
                    {ECOSYSTEM_TRACKS.map((track) => (
                        <motion.article
                            className="about-track"
                            key={track.audience}
                            {...revealProps(0.06)}
                            whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                            transition={SPRING_SNAPPY}
                        >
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
                        </motion.article>
                    ))}
                </div>

                <div className="about-pillars">
                    {CORE_PILLARS.map((pillar, index) => (
                        <motion.div
                            className="about-pillar"
                            key={pillar.num}
                            {...revealProps(index * 0.05)}
                            whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                            transition={SPRING_SNAPPY}
                        >
                            <span className="about-pillar__num">{pillar.num}</span>
                            <h4 className="about-pillar__title">{pillar.title}</h4>
                            <p className="about-pillar__desc">{pillar.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </Section>
    );
}