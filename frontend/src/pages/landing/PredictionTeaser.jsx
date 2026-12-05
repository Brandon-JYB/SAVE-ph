import { useEffect, useRef, useState } from "react";
import {
    AnimatePresence,
    animate,
    motion,
    useMotionValue,
    useReducedMotion,
} from "motion/react";
import {
    DATA_IS_SAMPLE,
    QUARTERS,
    currentQuarter,
    loadOptions,
    loadRegionForecast,
} from "../../api/Predictions";
import CtaButton from "../../components/actions/CtaButton";
import Select from "../../components/actions/Select";

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPRING_PILL = { type: "spring", stiffness: 460, damping: 34 };

function AnimatedScore({ value, reducedMotion }) {
    const spanRef = useRef(null);
    const prevValueRef = useRef(value);
    const motionVal = useMotionValue(value);
    const [delta, setDelta] = useState(0);

    useEffect(() => {
        const prev = prevValueRef.current;
        if (prev !== value) {
            setDelta(value - prev);
            prevValueRef.current = value;
        }

        if (reducedMotion) {
            motionVal.set(value);
            if (spanRef.current) spanRef.current.textContent = Math.round(value);
            return undefined;
        }

        const controls = animate(motionVal, value, {
            duration: 0.55,
            ease: EASE_OUT,
            onUpdate(latest) {
                if (spanRef.current) {
                    spanRef.current.textContent = Math.round(latest);
                }
            },
        });

        return () => controls.stop();
    }, [value, motionVal, reducedMotion]);

    return (
        <span className="teaser__score-wrap">
            <AnimatePresence mode="popLayout" initial={false}>
                {delta !== 0 && (
                    <motion.span
                        key={`${value}-${delta}`}
                        className={`teaser__trend ${delta > 0 ? "is-up" : "is-down"}`}
                        initial={
                            reducedMotion
                                ? false
                                : { opacity: 0, y: delta > 0 ? 4 : -4, scale: 0.9 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.24, ease: EASE_OUT }}
                    >
                        {delta > 0 ? `▲${delta}` : `▼${Math.abs(delta)}`}
                    </motion.span>
                )}
            </AnimatePresence>
            <span className="teaser__score" ref={spanRef}>
                {Math.round(value)}
            </span>
        </span>
    );
}

export default function PredictionTeaser() {
    const rootRef = useRef(null);
    const [started, setStarted] = useState(false);
    const [regions, setRegions] = useState([]);
    const [region, setRegion] = useState("");
    const [quarter, setQuarter] = useState(currentQuarter());
    const [forecast, setForecast] = useState(null);
    const [status, setStatus] = useState("idle"); // idle | loading | done | error
    const prefersReducedMotion = useReducedMotion();

    // only talk to the backend once this section is close to the screen
    useEffect(() => {
        const el = rootRef.current;
        if (!el || started) return undefined;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) setStarted(true);
            },
            { rootMargin: "300px" }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [started]);

    useEffect(() => {
        if (!started) return undefined;
        let cancelled = false;

        loadOptions()
            .then(({ regions: list }) => {
                if (cancelled || !list.length) return;
                setRegions(list);
                setRegion(list[0]);
            })
            .catch(() => {
                if (!cancelled) setStatus("error");
            });

        return () => {
            cancelled = true;
        };
    }, [started]);

    useEffect(() => {
        if (!region) return undefined;
        let cancelled = false;
        setStatus("loading");

        loadRegionForecast(region)
            .then((data) => {
                if (cancelled) return;
                setForecast(data);
                setStatus("done");
            })
            .catch(() => {
                if (!cancelled) setStatus("error");
            });

        return () => {
            cancelled = true;
        };
    }, [region]);

    const result = forecast?.[quarter];
    const showCard = status !== "error";

    return (
        <div className={"teaser" + (showCard ? "" : " teaser--solo")} ref={rootRef}>
            <motion.div
                className="teaser__copy"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
            >
                <span className="teaser__chip">AI-POWERED</span>
                <p>
                    The latest development in Artificial Intelligence has made it possible for us to help the farmers even more by providing an AI prediction model that predicts which plants are most optimal to plant within that quarter of the year based on historical data regarding weather, price, and other external factors.
                </p>
                <CtaButton baseClass="ai-btn" to="/predictions">
                    View Predictions
                </CtaButton>
            </motion.div>

            {showCard && (
                <motion.div
                    className="teaser__card"
                    aria-live="polite"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT }}
                >
                    <div className="teaser__top">
                        <span className="teaser__label">
                            TRY IT · LIVE MODEL
                        </span>
                        {DATA_IS_SAMPLE && <span className="teaser__sample">HISTORICAL DATA</span>}
                    </div>

                    <div className="teaser__field">
                        <Select
                            className="teaser__select"
                            value={region}
                            onValueChange={setRegion}
                            options={regions}
                            placeholder="Loading regions…"
                            disabled={!regions.length}
                            ariaLabel="Region"
                        />
                    </div>

                    <div className="teaser__quarters" role="group" aria-label="Quarter">
                        {QUARTERS.map((q) => {
                            const isActive = quarter === q.value;

                            return (
                                <button
                                    key={q.value}
                                    type="button"
                                    className={"teaser__q" + (isActive ? " is-active" : "")}
                                    aria-pressed={isActive}
                                    onClick={() => setQuarter(q.value)}
                                >
                                    {isActive && (
                                        <motion.span
                                            layoutId="teaser-quarter-pill"
                                            className="teaser__q-pill"
                                            transition={
                                                prefersReducedMotion ? { duration: 0 } : SPRING_PILL
                                            }
                                        />
                                    )}
                                    <span className="teaser__q-label">{q.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="teaser__season-bar">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.p
                                key={`${region}-${quarter}-${result?.season ?? "empty"}`}
                                className="teaser__season"
                                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                                transition={{ duration: 0.2, ease: EASE_OUT }}
                            >
                                {result?.season ?? "\u00a0"}
                            </motion.p>
                        </AnimatePresence>
                    </div>

                    {result ? (
                        <ol className="teaser__list">
                            {result.crops.map((crop, index) => {
                                const isTop = index === 0;

                                return (
                                    <li
                                        className={`teaser__row${isTop ? " is-top" : ""}`}
                                        key={crop.rank}
                                    >
                                        <span className="teaser__rank">{crop.rank}</span>

                                        <div className="teaser__crop">
                                            <div className="teaser__crop-head">
                                                <AnimatePresence mode="wait" initial={false}>
                                                    <motion.span
                                                        key={crop.name}
                                                        className="teaser__name"
                                                        initial={
                                                            prefersReducedMotion
                                                                ? false
                                                                : { opacity: 0, y: 4 }
                                                        }
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={
                                                            prefersReducedMotion
                                                                ? undefined
                                                                : { opacity: 0, y: -4 }
                                                        }
                                                        transition={{
                                                            duration: 0.2,
                                                            ease: EASE_OUT,
                                                        }}
                                                    >
                                                        {crop.name}
                                                    </motion.span>
                                                </AnimatePresence>

                                                {isTop && (
                                                    <span className="teaser__top-tag">
                                                        TOP PICK
                                                    </span>
                                                )}
                                            </div>

                                            <span className="teaser__bar" aria-hidden="true">
                                                <motion.span
                                                    className="teaser__fill"
                                                    initial={
                                                        prefersReducedMotion
                                                            ? false
                                                            : { scaleX: 0 }
                                                    }
                                                    animate={{
                                                        scaleX: Math.max(
                                                            0,
                                                            Math.min(1, crop.score / 100)
                                                        ),
                                                    }}
                                                    transition={
                                                        prefersReducedMotion
                                                            ? { duration: 0 }
                                                            : {
                                                                duration: 0.55,
                                                                delay: index * 0.05,
                                                                ease: EASE_OUT,
                                                            }
                                                    }
                                                />
                                            </span>
                                        </div>

                                        <AnimatedScore
                                            value={crop.score}
                                            reducedMotion={prefersReducedMotion}
                                        />
                                    </li>
                                );
                            })}
                        </ol>
                    ) : (
                        <p className="teaser__empty">Warming up the model…</p>
                    )}

                    <div className="teaser__foot">
                        <span>Quarterly Crop Outlook</span>
                    </div>
                </motion.div>
            )}
        </div>
    );
}