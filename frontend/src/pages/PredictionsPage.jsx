import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
    AnimatePresence,
    LayoutGroup,
    animate,
    motion,
    useMotionValue,
    useReducedMotion,
} from "motion/react";

import Select from "../components/actions/Select";

/*  ---------- COMPONENTS/LAYOUT ----------  */
import Section from "../components/layout/Section";

/*  ---------- PREDICTIONS ----------  */
import PriceChart from "./predictions/PriceChart";
import RainChart from "./predictions/RainChart";

/*  ---------- API ----------  */
import {
    DATA_IS_SAMPLE,
    QUARTERS,
    currentQuarter,
    formatPeso,
    loadOptions,
    loadRegionForecast,
} from "../api/Predictions";

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPRING_PILL = { type: "spring", stiffness: 460, damping: 34 };
const SPRING_ROW = { type: "spring", stiffness: 380, damping: 32 };

function trendOf(change) {
    if (change === null || change === undefined) {
        return { cls: "flat", text: "Price trend: not enough history yet" };
    }
    if (change > 1) return { cls: "up", text: `▲ ${change}% vs last year` };
    if (change < -1) return { cls: "down", text: `▼ ${Math.abs(change)}% vs last year` };
    return { cls: "flat", text: "▬ steady vs last year" };
}

function AnimatedNumber({ value, formatter = Math.round, reducedMotion }) {
    const spanRef = useRef(null);
    const motionVal = useMotionValue(value);

    useEffect(() => {
        if (reducedMotion) {
            motionVal.set(value);
            if (spanRef.current) spanRef.current.textContent = formatter(value);
            return undefined;
        }

        const controls = animate(motionVal, value, {
            duration: 0.5,
            ease: EASE_OUT,
            onUpdate(latest) {
                if (spanRef.current) {
                    spanRef.current.textContent = formatter(latest);
                }
            },
        });

        return () => controls.stop();
    }, [value, formatter, motionVal, reducedMotion]);

    return <span ref={spanRef}>{formatter(value)}</span>;
}

export default function PredictionsPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const prefersReducedMotion = useReducedMotion();

    const [regions, setRegions] = useState([]);
    const [optionsError, setOptionsError] = useState(false);
    const [region, setRegion] = useState("");
    const [quarter, setQuarter] = useState(() => {
        const wanted = Number(searchParams.get("quarter"));
        return QUARTERS.some((q) => q.value === wanted) ? wanted : currentQuarter();
    });
    const [forecast, setForecast] = useState(null);
    const [status, setStatus] = useState("idle"); // idle | loading | done | error
    const [highlight, setHighlight] = useState("");

    // Load regions and default to URL param or first region so data renders immediately
    useEffect(() => {
        let cancelled = false;

        loadOptions()
            .then(({ regions: list }) => {
                if (cancelled || !list.length) return;
                setRegions(list);
                const wanted = searchParams.get("region");
                setRegion(list.includes(wanted) ? wanted : list[0]);
            })
            .catch(() => {
                if (!cancelled) setOptionsError(true);
            });

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Keep URL query params synced for shareable links and browser navigation
    useEffect(() => {
        if (!region) return;
        const next = new URLSearchParams(searchParams);
        next.set("region", region);
        next.set("quarter", String(quarter));
        if (next.toString() !== searchParams.toString()) {
            setSearchParams(next, { replace: true });
        }
    }, [region, quarter, searchParams, setSearchParams]);

    // Choosing a region loads all four quarters at once, so changing quarter is instant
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
    const quarterIndex = QUARTERS.findIndex((q) => q.value === quarter);
    const quarterInfo = QUARTERS[quarterIndex] ?? QUARTERS[0];
    const crops = result?.crops ?? [];
    const cropNames = crops.map((crop) => crop.name);
    const activeName = cropNames.includes(highlight) ? highlight : cropNames[0];
    const topCrop = crops[0];

    const rainData = forecast
        ? QUARTERS.map((q) => {
              const list = forecast[q.value]?.crops ?? [];
              const mm = list.length
                  ? Math.round(
                        list.reduce((sum, crop) => sum + crop.avg_rainfall_mm, 0) / list.length
                    )
                  : 0;
              return { ...q, mm };
          })
        : [];

    const activeRain = rainData.find((d) => d.value === quarter);

    function stepQuarter(delta) {
        const nextIdx = (quarterIndex + delta + QUARTERS.length) % QUARTERS.length;
        setQuarter(QUARTERS[nextIdx].value);
    }

    function renderResults() {
        if (optionsError) {
            return (
                <div className="pred-state pred-state--error" role="alert">
                    <strong>The predictor isn't reachable</strong>
                    Check that the backend is running, then refresh the page.
                </div>
            );
        }

        if (!region || status === "loading") {
            return (
                <div className="pred-state" role="status">
                    <strong>Crunching the data…</strong>
                    {region
                        ? `Checking past weather and prices for ${region}.`
                        : "Loading regional crop forecasts."}
                </div>
            );
        }

        if (status === "error") {
            return (
                <div className="pred-state pred-state--error" role="alert">
                    <strong>We couldn't get predictions</strong>
                    Check your connection and try another region, or refresh the page.
                </div>
            );
        }

        if (!result || !crops.length) {
            return (
                <div className="pred-state">
                    <strong>No recommendation for this combination yet</strong>
                    Try another quarter or region.
                </div>
            );
        }

        return (
            <>
                <div className="pred-summary">
                    <div>
                        <div className="pred-summary__eyebrow">
                            <span>{region}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                                {quarterInfo.label} ({quarterInfo.months})
                            </span>
                        </div>
                        <h2>Best bets for {region}</h2>
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.p
                                key={`${region}-${quarter}-${result.season}`}
                                className="pred-season"
                                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                                transition={{ duration: 0.2, ease: EASE_OUT }}
                            >
                                {result.season}
                            </motion.p>
                        </AnimatePresence>
                    </div>

                    <div className="pred-summary__actions">
                        {DATA_IS_SAMPLE && <span className="pred-sample">SAMPLE DATA</span>}
                        <div className="pred-stepper" role="group" aria-label="Step quarters">
                            <button
                                type="button"
                                className="pred-stepper__btn"
                                onClick={() => stepQuarter(-1)}
                                aria-label="Previous quarter"
                            >
                                ← Prev
                            </button>
                            <button
                                type="button"
                                className="pred-stepper__btn"
                                onClick={() => stepQuarter(1)}
                                aria-label="Next quarter"
                            >
                                Next →
                            </button>
                        </div>
                    </div>
                </div>

                {/* At-a-Glance KPI Strip */}
                {topCrop && (
                    <div className="pred-kpis" aria-label="Quarter highlights">
                        <div className="pred-kpi pred-kpi--accent">
                            <span className="pred-kpi__label">#1 RECOMMENDED CROP</span>
                            <strong className="pred-kpi__value">{topCrop.name}</strong>
                            <span className="pred-kpi__sub">
                                Suitability score:{" "}
                                <b>
                                    <AnimatedNumber
                                        value={topCrop.score}
                                        reducedMotion={prefersReducedMotion}
                                    />
                                    /100
                                </b>
                            </span>
                        </div>

                        <div className="pred-kpi">
                            <span className="pred-kpi__label">TOP EST. INCOME</span>
                            <strong className="pred-kpi__value">
                                <AnimatedNumber
                                    value={topCrop.est_income_php_ha}
                                    formatter={(v) => formatPeso(Math.round(v))}
                                    reducedMotion={prefersReducedMotion}
                                />
                                <small> / ha</small>
                            </strong>
                            <span className="pred-kpi__sub">
                                Avg. farmgate: {formatPeso(topCrop.avg_price_php_kg, 1)} / kg
                            </span>
                        </div>

                        <div className="pred-kpi">
                            <span className="pred-kpi__label">SEASONAL RAINFALL</span>
                            <strong className="pred-kpi__value">
                                <AnimatedNumber
                                    value={activeRain?.mm ?? 0}
                                    reducedMotion={prefersReducedMotion}
                                />
                                <small> mm</small>
                            </strong>
                            <span className="pred-kpi__sub">{result.season}</span>
                        </div>
                    </div>
                )}

                <div className="pred-grid">
                    {/* Row 1, Left */}
                    <section className="pred-card pred-card--picks" aria-label="Recommended crops">
                        <div className="pred-card__head">
                            <div>
                                <span className="pred-label">TOP PICKS</span>
                                <h3>What to plant</h3>
                            </div>
                            <span className="pred-hint">Select to spotlight chart</span>
                        </div>

                        <LayoutGroup id="pred-crops-list">
                            <ol className="pred-picks">
                                {crops.map((crop, index) => {
                                    const trend = trendOf(crop.price_change_pct);
                                    const isActive = crop.name === activeName;

                                    return (
                                        <motion.li
                                            key={crop.name}
                                            layout={prefersReducedMotion ? false : "position"}
                                            transition={
                                                prefersReducedMotion ? { duration: 0 } : SPRING_ROW
                                            }
                                        >
                                            <button
                                                type="button"
                                                className={
                                                    "pred-pick" + (isActive ? " is-selected" : "")
                                                }
                                                aria-pressed={isActive}
                                                onClick={() => setHighlight(crop.name)}
                                            >
                                                <span
                                                    className={`pred-pick__rank pred-pick__rank--${index + 1}`}
                                                >
                                                    {crop.rank}
                                                </span>

                                                <span className="pred-pick__main">
                                                    <span className="pred-pick__top">
                                                        <span className="pred-pick__title">
                                                            <span className="pred-pick__name">
                                                                {crop.name}
                                                            </span>
                                                            {isActive && (
                                                                <span className="pred-pick__badge">
                                                                    CHARTED
                                                                </span>
                                                            )}
                                                        </span>
                                                        <span className="pred-score">
                                                            <AnimatedNumber
                                                                value={crop.score}
                                                                reducedMotion={prefersReducedMotion}
                                                            />
                                                            <small>/100</small>
                                                        </span>
                                                    </span>

                                                    <span
                                                        className="pred-conf"
                                                        role="img"
                                                        aria-label={`Income potential ${crop.score} out of 100`}
                                                    >
                                                        <motion.span
                                                            className={`pred-conf__fill pred-conf__fill--${index + 1}`}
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
                                                                          duration: 0.5,
                                                                          ease: EASE_OUT,
                                                                      }
                                                            }
                                                        />
                                                    </span>

                                                    <span className="pred-pick__meta">
                                                        <span>
                                                            {formatPeso(crop.est_income_php_ha)} / ha
                                                        </span>
                                                        <span>
                                                            {formatPeso(crop.avg_price_php_kg, 1)} / kg
                                                        </span>
                                                    </span>

                                                    <span
                                                        className={`pred-trend pred-trend--${trend.cls}`}
                                                    >
                                                        {trend.text}
                                                    </span>
                                                </span>
                                            </button>
                                        </motion.li>
                                    );
                                })}
                            </ol>
                        </LayoutGroup>
                    </section>

                    {/* Row 1, Right */}
                    <section className="pred-card pred-card--price" aria-label="Price history">
                        <div className="pred-card__head">
                            <div>
                                <span className="pred-label">PRICE TREND</span>
                                <h3>Past prices, per quarter</h3>
                            </div>
                            <span className="pred-hint">Spotlighting {activeName}</span>
                        </div>

                        <div className="pred-chart-scroll">
                            <PriceChart
                                history={result.price_history}
                                crops={cropNames}
                                highlight={activeName}
                            />
                        </div>

                        <div
                            className="pred-legend"
                            role="group"
                            aria-label="Highlight crop on price chart"
                        >
                            {cropNames.map((name, i) => {
                                const isSelected = name === activeName;
                                return (
                                    <button
                                        key={name}
                                        type="button"
                                        aria-pressed={isSelected}
                                        onClick={() => setHighlight(name)}
                                        className={`pred-legend__item pred-legend__item--${i + 1}${
                                            isSelected ? " is-active" : ""
                                        }`}
                                    >
                                        {name}
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    {/* Row 2, Left */}
                    <section
                        className="pred-card pred-card--weather"
                        aria-label="Rainfall through the year"
                    >
                        <div className="pred-card__head">
                            <div>
                                <span className="pred-label">WEATHER OUTLOOK</span>
                                <h3>Rain through the year</h3>
                            </div>
                            <span className="pred-hint">Click to switch</span>
                        </div>

                        <div className="pred-chart-scroll">
                            <RainChart data={rainData} selected={quarter} />
                        </div>

                        <div
                            className="pred-rain-tabs"
                            role="group"
                            aria-label="Jump to quarter from rainfall outlook"
                        >
                            {rainData.map((d) => (
                                <button
                                    key={d.value}
                                    type="button"
                                    className={
                                        "pred-rain-tab" +
                                        (d.value === quarter ? " is-active" : "")
                                    }
                                    aria-pressed={d.value === quarter}
                                    onClick={() => setQuarter(d.value)}
                                >
                                    <strong>{d.label}</strong>
                                    <span>{d.mm} mm</span>
                                </button>
                            ))}
                        </div>

                        <p className="pred-caption">
                            Average rainfall per quarter in {region}. Highlighted:{" "}
                            {quarterInfo.label}, {result.season.toLowerCase()}.
                        </p>
                    </section>

                    {/* Row 2, Right */}
                    <aside className="pred-card pred-card--note">
                        <div className="pred-card__head">
                            <div>
                                <span className="pred-label">HOW TO READ THIS</span>
                                <h3>Estimates, not promises</h3>
                            </div>
                        </div>

                        <div className="pred-note__body">
                            <p>
                                Income potential compares each crop's expected income with the best
                                crop-and-season combination in our data. It's a score out of 100,
                                not a guarantee.
                            </p>
                            <p>{result.disclaimer}</p>
                            {DATA_IS_SAMPLE && (
                                <p className="pred-note__demo">
                                    Right now the model learns from generated sample data, so treat
                                    these results as a demo.
                                </p>
                            )}
                        </div>
                    </aside>
                </div>
            </>
        );
    }

    return (
        <Section id="Predictions" tone="light" watermark="PLAN">
            <div className="pred">
                <header className="pred-header">
                    <p className="pred-eyebrow">check out our predictions!</p>
                    <h1>Next generation</h1>
                    <h1>of crops</h1>
                    <p className="pred-lede">
                        Pick your region and the quarter you plan to plant in. Our AI model suggests
                        which crops fit best, using past weather and price data.
                    </p>
                </header>

                <form className="pred-form" onSubmit={(event) => event.preventDefault()}>
                    <div className="pred-field">
                        <label htmlFor="pred-region">Region</label>
                        <Select
                            id="pred-region"
                            value={region}
                            onValueChange={setRegion}
                            options={regions}
                            placeholder={regions.length ? "Select your region" : "Loading regions…"}
                            disabled={!regions.length}
                        />
                    </div>

                    <fieldset className="pred-quarters">
                        <legend>Planting Quarter</legend>

                        <div className="pred-quarters__row">
                            {QUARTERS.map((q) => {
                                const isChecked = quarter === q.value;

                                return (
                                    <label
                                        key={q.value}
                                        className={"pred-quarter" + (isChecked ? " is-checked" : "")}
                                    >
                                        <input
                                            type="radio"
                                            name="quarter"
                                            value={q.value}
                                            checked={isChecked}
                                            onChange={() => setQuarter(q.value)}
                                        />
                                        {isChecked && (
                                            <motion.span
                                                layoutId="pred-page-quarter-pill"
                                                className="pred-quarter__pill"
                                                transition={
                                                    prefersReducedMotion
                                                        ? { duration: 0 }
                                                        : SPRING_PILL
                                                }
                                            />
                                        )}
                                        <span className="pred-quarter__inner">
                                            <strong>{q.label}</strong>
                                            <small>{q.months}</small>
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>
                </form>

                <div className="pred-results" aria-live="polite">
                    {renderResults()}
                </div>
            </div>
        </Section>
    );
}