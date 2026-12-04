import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

const WIPE_DURATION = 1.2;
const SWAP_DELAY_MS = Math.round(WIPE_DURATION * 0.45 * 1000);

export default function ScopeTransition({
    activeKey,
    curtainClassName = "scope-curtain",
    children,
}) {
    const [curtain, setCurtain] = useState(null);
    const [renderedChildren, setRenderedChildren] = useState(children);

    const renderedKeyRef = useRef(activeKey);
    const latestChildrenRef = useRef(children);
    const swapTimerRef = useRef(null);
    const runIdRef = useRef(0);

    latestChildrenRef.current = children;

    // Keep form inputs and step state synced when idle on the active tab
    useEffect(() => {
        if (!curtain && activeKey === renderedKeyRef.current) {
            setRenderedChildren(children);
        }
    }, [activeKey, curtain, children]);

    // Run one continuous diagonal wipe and swap content at the covered midpoint
    useEffect(() => {
        if (activeKey === renderedKeyRef.current) return;

        clearTimeout(swapTimerRef.current);
        runIdRef.current += 1;
        const currentRun = runIdRef.current;

        setCurtain({ id: currentRun });

        swapTimerRef.current = setTimeout(() => {
            if (runIdRef.current !== currentRun) return;
            renderedKeyRef.current = activeKey;
            setRenderedChildren(latestChildrenRef.current);
        }, SWAP_DELAY_MS);
    }, [activeKey]);

    useEffect(() => () => clearTimeout(swapTimerRef.current), []);

    const handleAnimationComplete = () => {
        setCurtain(null);
        setRenderedChildren(latestChildrenRef.current);
    };

    return (
        <>
            {renderedChildren}

            {curtain && (
                <>
                    <motion.div
                        key={curtain.id}
                        className={curtainClassName}
                        initial={{ skewX: -20, x: "-100%" }}
                        animate={{
                            skewX: -20,
                            x: ["-100%", "0%", "100%"],
                        }}
                        transition={{
                            duration: WIPE_DURATION,
                            times: [0, 0.45, 1],
                            ease: [
                                [0.4, 0, 1, 1],
                                [0, 0, 0.2, 1],
                            ],
                        }}
                        onAnimationComplete={handleAnimationComplete}
                        aria-hidden="true"
                    />
                </>
            )}
        </>
    );
}