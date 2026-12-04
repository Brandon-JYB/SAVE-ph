import { createContext, forwardRef, useContext, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";

const PageTransitionContext = createContext(null);

export function usePageNavigate() {
    return useContext(PageTransitionContext);
}

function normalizePath(path) {
    return path.replace(/\/+$/, "") || "/";
}

function isSameRoute(to, currentPathname) {
    const rawPath =
        typeof to === "string"
            ? new URL(to, window.location.origin).pathname
            : to?.pathname ?? "";
    return normalizePath(rawPath) === normalizePath(currentPathname);
}

function scrollToTarget(to, smooth = false, onDone) {
    const url = new URL(
        typeof to === "string" ? to : `${to.pathname ?? ""}${to.search ?? ""}${to.hash ?? ""}`,
        window.location.origin
    );

    const performScroll = (target) => {
        if (window.__lenis) {
            window.__lenis.scrollTo(target, {
                offset: typeof target === "number" ? 0 : -80,
                immediate: !smooth,
                force: true,
            });
        } else if (typeof target === "number") {
            window.scrollTo({ top: target, behavior: smooth ? "smooth" : "auto" });
        } else {
            const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 80);
            window.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
        }
    };

    if (!url.hash) {
        performScroll(0);
        onDone?.();
        return;
    }

    const targetId = decodeURIComponent(url.hash.slice(1));
    let attempts = 0;
    let lastTop = null;

    const attemptScroll = () => {
        const el = document.getElementById(targetId);

        if (el) {
            const top = Math.round(el.getBoundingClientRect().top + window.scrollY);
            performScroll(el);

            if (lastTop !== null && Math.abs(top - lastTop) < 2) {
                onDone?.();
                return;
            }
            lastTop = top;
        }

        if (attempts < 20) {
            attempts += 1;
            requestAnimationFrame(attemptScroll);
        } else {
            onDone?.();
        }
    };

    requestAnimationFrame(attemptScroll);
}

export const PageLink = forwardRef(function PageLink({ to, onClick, children, ...rest }, ref) {
    const location = useLocation();
    const navigate = useNavigate();
    const triggerTransition = usePageNavigate();

    const handleClick = (e) => {
        onClick?.(e);

        if (
            e.defaultPrevented ||
            e.button !== 0 ||
            e.metaKey ||
            e.ctrlKey ||
            e.shiftKey ||
            e.altKey
        ) {
            return;
        }

        if (isSameRoute(to, location.pathname)) {
            e.preventDefault();
            const target =
                typeof to === "string"
                    ? to
                    : `${to.pathname ?? ""}${to.search ?? ""}${to.hash ?? ""}`;
            if (target !== `${location.pathname}${location.search}${location.hash}`) {
                navigate(to, { replace: true });
            }
            scrollToTarget(to, true);
            return;
        }

        e.preventDefault();
        triggerTransition(to);
    };

    return (
        <Link ref={ref} to={to} onClick={handleClick} {...rest}>
            {children}
        </Link>
    );
});

export function PageTransitionProvider({ children }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [curtain, setCurtain] = useState(null);
    const isTransitioning = useRef(false);

    const triggerTransition = (to) => {
        if (isTransitioning.current || isSameRoute(to, location.pathname)) return;

        isTransitioning.current = true;
        setCurtain({ to, phase: "covering" });
    };

    const handleAnimationComplete = () => {
        if (!curtain) return;

        if (curtain.phase === "covering") {
            navigate(curtain.to);
            scrollToTarget(curtain.to, false, () => {
                setCurtain((prev) => (prev ? { ...prev, phase: "revealing" } : null));
            });
        } else {
            isTransitioning.current = false;
            setCurtain(null);
        }
    };

    return (
        <PageTransitionContext.Provider value={triggerTransition}>
            {children}

            <AnimatePresence>
                {curtain && (
                    <motion.div
                        className="page-transition-curtain"
                        initial={{ skewX: -20, x: "-100%" }}
                        animate={{
                            skewX: -20,
                            x: curtain.phase === "covering" ? "0%" : "100%",
                        }}
                        transition={{
                            duration: 0.42,
                            ease: [0.65, 0, 0.35, 1],
                        }}
                        onAnimationComplete={handleAnimationComplete}
                    />
                )}
            </AnimatePresence>
        </PageTransitionContext.Provider>
    );
}