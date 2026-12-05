import { motion, useReducedMotion } from "motion/react";

/*  ---------- IMAGES ----------  */
import whyBreakImg from "../../images/why-break.png";
import whyFoodImg from "../../images/why-food.jpg";
import whyWorkforceImg from "../../images/why-workforce.jpg";

const WHY_CARDS = [
    {
        id: "workforce",
        stat: "57–59 YRS OLD",
        title: "GRAYING WORKFORCE",
        image: whyWorkforceImg,
        alt: "An older Filipino farmer working in the field",
        source: {
            name: "Manila Times via SEARCA",
            type: "Editorial",
            url: "https://www.searca.org/press/aging-farmers-could-add-food-insecurity",
        },
        body: (
            <>
                The average age of the Filipino farmer ranges between <strong>57 and 59 years old</strong>. Experts predict a critical shortage of farmers within the next 10 to 12 years if younger generations do not step up.
            </>
        ),
    },
    {
        id: "food",
        stat: "FOOD SECURITY",
        title: "GROWING FOOD INSECURITY",
        image: whyFoodImg,
        alt: "Freshly harvested rice grains",
        source: {
            name: "PIDS · BusinessWorld",
            type: "News",
            url: "https://bworldonline.com/top-stories/2025/04/10/665067/hunger-knocks-on-door-as-philippine-farmers-vanish/",
        },
        body: (
            <>
                A dramatic drop in farm workers translates directly to an inability to maintain food <strong>self-sufficiency</strong>, forcing the country to rely heavily on expensive imported commodities.
            </>
        ),
    },
    {
        id: "stereotypes",
        stat: "SHIFTING MINDSETS",
        title: "BREAKING STEREOTYPES",
        image: whyBreakImg,
        alt: "Young volunteers smiling while working on a local farm",
        source: {
            name: "Mercado & Osbahr, 2023",
            type: "Study",
            url: "https://doi.org/10.37801/ajad2023.20.2.3",
        },
        body: (
            <>
                Agriculture is widely stigmatized in rural communities as an unprofitable, low-status, and physically exhausting <strong>"poor man's profession."</strong>
            </>
        ),
    },
];

const EASE_OUT = [0.22, 1, 0.36, 1];

export default function WhyGrid() {
    const prefersReducedMotion = useReducedMotion();

    return (
        <div className="why-grid">
            {WHY_CARDS.map((card, index) => (
                <motion.article
                    key={card.id}
                    className="why-card"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                        duration: 0.45,
                        delay: index * 0.08,
                        ease: EASE_OUT,
                    }}
                >
                    <div className="why-card__media">
                        <img src={card.image} alt={card.alt} loading="lazy" />
                        <span className="why-card__stat">{card.stat}</span>
                    </div>

                    <div className="why-card__body">
                        <h3>{card.title}</h3>
                        <p>{card.body}</p>
                    </div>

                    {card.source && (
                        <div className="why-card__foot">
                            <span className="why-card__type">{card.source.type}</span>
                            <a
                                className="why-card__source-link"
                                href={card.source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Read source: ${card.source.name} (opens in a new tab)`}
                            >
                                <span>{card.source.name}</span>
                                <svg
                                    width="13"
                                    height="13"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.4"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M7 17L17 7" />
                                    <path d="M7 7h10v10" />
                                </svg>
                            </a>
                        </div>
                    )}
                </motion.article>
            ))}
        </div>
    );
}