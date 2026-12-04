import { useEffect, useRef } from "react";
import { ReactLenis } from "lenis/react";
import { cancelFrame, frame } from "motion/react";
import "lenis/dist/lenis.css";

export default function SmoothScroll({ children }) {
    const lenisRef = useRef(null);

    useEffect(() => {
        const update = ({ timestamp }) => {
            lenisRef.current?.lenis?.raf(timestamp);
        };

        frame.setup(update, true);
        return () => cancelFrame(update);
    }, []);

    useEffect(() => {
        window.__lenis = lenisRef.current?.lenis;
        return () => {
            delete window.__lenis;
        };
    }, []);

    return (
        <ReactLenis root options={{ autoRaf: false }} ref={lenisRef}>
            {children}
        </ReactLenis>
    );
}