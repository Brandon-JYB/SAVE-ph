import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import UseAnimations from "react-useanimations";
import arrowLeft from "react-useanimations/lib/arrowLeft";
import arrowRight from "react-useanimations/lib/arrowRight";
import externalLink from "react-useanimations/lib/externalLink";

/*  ---------- IMAGES ----------  */
import whyBreakImg from "../../images/why-break.png";
import whyFoodImg from "../../images/why-food.jpg";
import whyWorkforceImg from "../../images/why-workforce.jpg";

const WHY_CARDS = [
    {
        id: "workforce",
        title: "GRAYING WORKFORCE",
        image: whyWorkforceImg,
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
        title: "GROWING FOOD INSECURITY",
        image: whyFoodImg,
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
        title: "BREAKING STEREOTYPES",
        image: whyBreakImg,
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

const OFFSETS = [-2, -1, 0, 1, 2];

export default function WhyCarousel() {
    const [virtualIndex, setVirtualIndex] = useState(0);
    const sectionRef = useRef(null);
    const touchStartX = useRef(0);

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start end", "end start"],
    });
    const imageY = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);

    const total = WHY_CARDS.length;
    const active = ((virtualIndex % total) + total) % total;

    const next = () => setVirtualIndex((v) => v + 1);
    const prev = () => setVirtualIndex((v) => v - 1);

    function handleKeyDown(event) {
        if (event.key === "ArrowRight") next();
        if (event.key === "ArrowLeft") prev();
    }

    function handleTouchEnd(event) {
        const dx = event.changedTouches[0].clientX - touchStartX.current;
        if (dx < -40) next();
        else if (dx > 40) prev();
    }

    return (
        <div
            ref={sectionRef}
            className="why"
            role="region"
            aria-roledescription="carousel"
            aria-label="Why your community needs you"
            onKeyDown={handleKeyDown}
        >
            <div
                className="why__carousel"
                onTouchStart={(e) => {
                    touchStartX.current = e.touches[0].clientX;
                }}
                onTouchEnd={handleTouchEnd}
            >
                <div
                    className="why__track"
                    style={{ "--virtual-index": virtualIndex }}
                >
                    {OFFSETS.map((offset) => {
                        const vIdx = virtualIndex + offset;
                        const index = ((vIdx % total) + total) % total;
                        const { title, image, body, source } = WHY_CARDS[index];
                        const isActive = offset === 0;

                        return (
                            <div
                                key={vIdx}
                                className="why__slot"
                                style={{ "--v-idx": vIdx }}
                            >
                                <div
                                    className={"why__slide" + (isActive ? " is-active" : "")}
                                    role="group"
                                    aria-roledescription="slide"
                                    aria-label={`${index + 1} of ${total}`}
                                    aria-hidden={!isActive}
                                    onClick={() => !isActive && setVirtualIndex(vIdx)}
                                >
                                    <article className="why__card">
                                        <div className="why__media">
                                            <motion.div
                                                className="why__media-parallax"
                                                style={{ y: imageY }}
                                            >
                                                <img
                                                    src={image}
                                                    alt=""
                                                    loading="lazy"
                                                    draggable={false}
                                                />
                                            </motion.div>
                                            {source && (
                                                <UseAnimations
                                                    animation={externalLink}
                                                    size={28}
                                                    render={(eventProps, animationProps) => (
                                                        <a
                                                            className="why__source-btn"
                                                            href={source.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            aria-label={`Read the source: ${source.name} (opens in a new tab)`}
                                                            title={`Read the source: ${source.name}`}
                                                            tabIndex={isActive ? 0 : -1}
                                                            onMouseEnter={eventProps.onMouseEnter}
                                                            onMouseLeave={eventProps.onMouseLeave}
                                                            onFocus={eventProps.onFocus}
                                                        >
                                                            <span className="cta-icon why__source-icon" aria-hidden="true">
                                                                <span
                                                                    {...animationProps}
                                                                    style={{
                                                                        ...animationProps?.style,
                                                                        display: "inline-flex",
                                                                        alignItems: "center",
                                                                        justifyContent: "center",
                                                                    }}
                                                                />
                                                            </span>
                                                        </a>
                                                    )}
                                                />
                                            )}
                                        </div>

                                        <div className="why__body">
                                            <h3>{title}</h3>
                                            <p>{body}</p>
                                        </div>

                                        {source && (
                                            <div className="why__foot">
                                                <span className="why__tags">
                                                    <span className="why__tag why__tag--type">
                                                        {source.type}
                                                    </span>
                                                    <span className="why__tag">{source.name}</span>
                                                </span>
                                            </div>
                                        )}
                                    </article>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="why__controls">
                <UseAnimations
                    animation={arrowLeft}
                    size={22}
                    render={(eventProps, animationProps) => (
                        <button
                            type="button"
                            className="why__nav-btn"
                            onClick={prev}
                            onMouseEnter={eventProps.onMouseEnter}
                            onMouseLeave={eventProps.onMouseLeave}
                            aria-label="Previous card"
                        >
                            <span className="cta-icon why__nav-icon" aria-hidden="true">
                                <span
                                    {...animationProps}
                                    style={{
                                        ...animationProps?.style,
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                />
                            </span>
                        </button>
                    )}
                />

                <span className="why__page-count" aria-live="polite">
                    {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                </span>

                <UseAnimations
                    animation={arrowRight}
                    size={22}
                    render={(eventProps, animationProps) => (
                        <button
                            type="button"
                            className="why__nav-btn"
                            onClick={next}
                            onMouseEnter={eventProps.onMouseEnter}
                            onMouseLeave={eventProps.onMouseLeave}
                            aria-label="Next card"
                        >
                            <span className="cta-icon why__nav-icon" aria-hidden="true">
                                <span
                                    {...animationProps}
                                    style={{
                                        ...animationProps?.style,
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                />
                            </span>
                        </button>
                    )}
                />
            </div>
        </div>
    );
}