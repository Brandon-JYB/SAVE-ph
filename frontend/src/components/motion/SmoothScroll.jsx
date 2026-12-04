import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { ReactLenis } from "lenis/react";
import { cancelFrame, frame } from "motion/react";
import "lenis/dist/lenis.css";

export default function SmoothScroll({ children }) {
    const lenisRef = useRef(null);
    const { pathname, hash } = useLocation();

    useEffect(() => {
        const update = ({ timestamp }) => {
            lenisRef.current?.lenis?.raf(timestamp);
        };

        frame.setup(update, true);
        return () => cancelFrame(update);
    }, []);

    useEffect(() => {
        const lenis = lenisRef.current?.lenis;
        if (!lenis) return;

        if (hash) {
            lenis.scrollTo(hash, { duration: 1.4 });
        } else {
            lenis.scrollTo(0, { immediate: true });
        }
    }, [pathname, hash]);

    return (
        <ReactLenis root options={{ autoRaf: false }} ref={lenisRef}>
            {children}
        </ReactLenis>
    );
}