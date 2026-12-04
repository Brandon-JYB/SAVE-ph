import { createContext, useContext, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";

const PageTransitionContext = createContext(null);

export function usePageNavigate() {
    return useContext(PageTransitionContext);
}

function isSameRoute(to, currentPathname) {
    const targetPath = new URL(to, window.location.origin).pathname;
    return targetPath === currentPathname;
}

export function PageLink({ to, onClick, children, ...rest }) {
    const location = useLocation();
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

        if (isSameRoute(to, location.pathname)) return;

        e.preventDefault();
        triggerTransition(to);
    };

    return (
        <Link to={to} onClick={handleClick} {...rest}>
            {children}
        </Link>
    );
}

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
            window.scrollTo(0, 0);
            setCurtain((prev) => (prev ? { ...prev, phase: "revealing" } : null));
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