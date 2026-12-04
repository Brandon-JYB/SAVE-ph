import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion, stagger } from "motion/react";
import { PageLink } from "../motion/PageTransition";
import TabSelect from "../motion/TabSelect";

import logo from "../../images/SAVE.png";
import useActiveSection from "../../hooks/useActiveSection";
import "../../css/style.css";

const NAV_LINKS = [
    { id: "Home", label: "Home", to: "/#Home" },
    { id: "About", label: "About", to: "/#About" },
    { id: "Process", label: "Process", to: "/#Process" },
    { id: "Questions", label: "Questions", to: "/#Questions" },
    { id: "Discover", label: "Discover", to: "/#Discover" },
];

const SECTION_IDS = NAV_LINKS.map((link) => link.id);
const MOBILE_QUERY = "(max-width: 768px)";

const drawerVariants = {
    open: {
        clipPath: "circle(150% at calc(100% - 25px) -35px)",
        transition: {
            type: "spring",
            stiffness: 38,
            restDelta: 2,
        },
    },
    closed: {
        clipPath: "circle(24px at calc(100% - 25px) -35px)",
        transition: {
            delay: 0.16,
            type: "spring",
            stiffness: 400,
            damping: 40,
        },
    },
};

const listVariants = {
    open: {
        transition: { delayChildren: stagger(0.06, { startDelay: 0.12 }) },
    },
    closed: {
        transition: { delayChildren: stagger(0.04, { from: "last" }) },
    },
};

const itemVariants = {
    open: {
        y: 0,
        opacity: 1,
        transition: {
            y: { type: "spring", stiffness: 450, damping: 28 },
            opacity: { duration: 0.2 },
        },
    },
    closed: {
        y: 26,
        opacity: 0,
        transition: {
            y: { type: "spring", stiffness: 500, damping: 35 },
            opacity: { duration: 0.15 },
        },
    },
};

function BurgerPath(props) {
    return (
        <motion.path
            fill="transparent"
            strokeWidth="2.6"
            stroke="currentColor"
            strokeLinecap="round"
            {...props}
        />
    );
}

export default function NavBar() {
    const scrollActive = useActiveSection(SECTION_IDS);
    const { key, pathname } = useLocation();
    const active = pathname === "/predictions" ? "Discover" : scrollActive;

    const navRef = useRef(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(() =>
        typeof window !== "undefined" ? window.matchMedia(MOBILE_QUERY).matches : false
    );

    useEffect(() => {
        const mql = window.matchMedia(MOBILE_QUERY);
        const onChange = (event) => {
            setIsMobile(event.matches);
            if (!event.matches) setMenuOpen(false);
        };
        mql.addEventListener("change", onChange);
        return () => mql.removeEventListener("change", onChange);
    }, []);

    // close mobile menu on route change, Escape, or outside tap
    useEffect(() => {
        setMenuOpen(false);
    }, [key]);

    useEffect(() => {
        if (!menuOpen) return undefined;

        const onKey = (event) => {
            if (event.key === "Escape") setMenuOpen(false);
        };
        const onPointerDown = (event) => {
            if (navRef.current && !navRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        };

        window.addEventListener("keydown", onKey);
        document.addEventListener("pointerdown", onPointerDown);
        return () => {
            window.removeEventListener("keydown", onKey);
            document.removeEventListener("pointerdown", onPointerDown);
        };
    }, [menuOpen]);

    return (
        <div className="box">
            <motion.nav
                ref={navRef}
                className="navbar"
                initial={{ opacity: 0, y: -36 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    type: "spring",
                    stiffness: 180,
                    damping: 20,
                    delay: 0.1,
                }}
            >
                <PageLink
                    to="/#Home"
                    className="logo-container"
                    aria-label="SAVE Philippines, back to the top"
                    onClick={() => setMenuOpen(false)}
                >
                    <img src={logo} alt="SAVE Philippines logo" />
                </PageLink>

                {!isMobile && (
                    <TabSelect
                        id="nav-menu"
                        layoutId="navbar-nav-pill"
                        items={NAV_LINKS}
                        activeId={active}
                        onSelect={() => setMenuOpen(false)}
                        role="navigation"
                        ariaLabel="Primary navigation"
                        className="nav-links"
                        tabClassName="nav-link"
                        labelClassName="nav-link__label"
                        indicatorClassName="nav-indicator"
                        trailing={
                            <PageLink
                                to="/contact"
                                className="contact-link"
                                onClick={() => setMenuOpen(false)}
                            >
                                <div className="special-bg" />
                                <span>Contact</span>
                            </PageLink>
                        }
                    />
                )}

                <div className="navbar__end">
                    <div className="status-pill">
                        <span className="status-pill__dot" aria-hidden="true" />
                        <span className="status-pill__text">open for volunteers</span>
                    </div>

                    <motion.button
                        type="button"
                        className="nav-burger"
                        initial={false}
                        animate={menuOpen ? "open" : "closed"}
                        aria-expanded={menuOpen}
                        aria-controls="nav-mobile-menu"
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        onClick={() => setMenuOpen((open) => !open)}
                        whileTap={{ scale: 0.93 }}
                    >
                        <svg width="23" height="23" viewBox="0 0 23 23" aria-hidden="true">
                            <BurgerPath
                                variants={{
                                    closed: { d: "M 2 3.5 L 21 3.5" },
                                    open: { d: "M 4 18.5 L 19 3.5" },
                                }}
                            />
                            <BurgerPath
                                d="M 2 11 L 21 11"
                                variants={{
                                    closed: { opacity: 1 },
                                    open: { opacity: 0 },
                                }}
                                transition={{ duration: 0.1 }}
                            />
                            <BurgerPath
                                variants={{
                                    closed: { d: "M 2 18.5 L 21 18.5" },
                                    open: { d: "M 4 3.5 L 19 18.5" },
                                }}
                            />
                        </svg>
                    </motion.button>
                </div>

                <AnimatePresence>
                    {isMobile && menuOpen && (
                        <motion.div
                            id="nav-mobile-menu"
                            className="nav-mobile"
                            role="navigation"
                            aria-label="Primary navigation"
                            variants={drawerVariants}
                            initial="closed"
                            animate="open"
                            exit="closed"
                        >
                            <motion.ul className="nav-mobile__list" variants={listVariants}>
                                {NAV_LINKS.map((link) => {
                                    const isCurrent = active === link.id;
                                    return (
                                        <motion.li
                                            key={link.id}
                                            className="nav-mobile__item"
                                            variants={itemVariants}
                                            whileHover={{ scale: 1.03 }}
                                            whileTap={{ scale: 0.97 }}
                                        >
                                            <PageLink
                                                to={link.to}
                                                className={"nav-mobile__link" + (isCurrent ? " is-active" : "")}
                                                onClick={() => setMenuOpen(false)}
                                            >
                                                {isCurrent && (
                                                    <motion.span
                                                        layoutId="navbar-mobile-pill"
                                                        className="nav-indicator"
                                                        transition={{
                                                            type: "spring",
                                                            stiffness: 380,
                                                            damping: 32,
                                                        }}
                                                    />
                                                )}
                                                <span className="nav-link__label">{link.label}</span>
                                            </PageLink>
                                        </motion.li>
                                    );
                                })}

                                <motion.li
                                    className="nav-mobile__item nav-mobile__item--cta"
                                    variants={itemVariants}
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                >
                                    <PageLink
                                        to="/contact"
                                        className="nav-mobile__contact"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <div className="special-bg" />
                                        <span>Contact</span>
                                    </PageLink>
                                </motion.li>
                            </motion.ul>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.nav>
        </div>
    );
}