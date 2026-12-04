import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import AccordionItem from "../landing/AccordionItem";
import MailIcon from "../../components/svg/MailIcon";
import PinIcon from "../../components/svg/PinIcon";
import ConfirmIcon from "../../components/svg/ConfirmIcon";
import SendIcon from "../../components/svg/SendIcon";
import HeartIcon from "../../components/svg/HeartIcon";

const PROCESS_STEPS = [
    {
        title: "Email & Number",
        Icon: MailIcon,
        description: "Tell us your name, email, mobile number, and the date you'd like to join.",
    },
    {
        title: "Farm Selection",
        Icon: PinIcon,
        description: "Browse the available farms and pick the one you'd like to volunteer at.",
    },
    {
        title: "Confirm Match",
        Icon: ConfirmIcon,
        description: "Review your details and your chosen farm, then confirm your registration.",
    },
    {
        title: "Receive Confirmation Feedback",
        Icon: SendIcon,
        description: "We send a confirmation to your email, with a reference code you can keep.",
    },
    {
        title: "Keep In Touch",
        Icon: HeartIcon,
        description: "After your schedule concludes, we’d appreciate hearing how your experience went.",
    },
];

const EASE_OUT = [0.22, 1, 0.36, 1];
const EASE_FLOW = [0.4, 0, 0.2, 1];
const SPRING_ICON = { type: "spring", stiffness: 420, damping: 26 };

export default function ProcessSteps() {
    const [openIndex, setOpenIndex] = useState(0);
    const [prevOpenIndex, setPrevOpenIndex] = useState(0);
    const prefersReducedMotion = useReducedMotion();

    function handleToggle(index) {
        setPrevOpenIndex(openIndex ?? 0);
        setOpenIndex((prev) => (prev === index ? null : index));
    }

    const activeTarget = openIndex ?? 0;
    const isMovingDown = activeTarget > prevOpenIndex;
    const spanCount = Math.abs(activeTarget - prevOpenIndex);

    return (
        <div className="process-steps-container">
            {PROCESS_STEPS.map(({ title, Icon, description }, index) => {
                const isOpen = openIndex === index;
                const isReached = openIndex !== null && index <= openIndex;
                const isSegmentActive = openIndex !== null && index < openIndex;
                const hasNext = index < PROCESS_STEPS.length - 1;

                // Cascade top-to-bottom when progressing downward, bottom-to-top when rewinding
                const segmentStep = isMovingDown
                    ? Math.max(0, index - prevOpenIndex)
                    : Math.max(0, prevOpenIndex - 1 - index);
                const segmentDelay = prefersReducedMotion ? 0 : segmentStep * 0.16;
                const segmentDuration = prefersReducedMotion ? 0 : spanCount > 1 ? 0.26 : 0.45;

                // Sync each circle's arrival highlight with the line reaching it
                const circleStep = isMovingDown ? Math.max(0, index - prevOpenIndex) : 0;
                const circleDelay =
                    prefersReducedMotion || !isMovingDown || circleStep === 0
                        ? 0
                        : circleStep * 0.16 + 0.1;

                return (
                    <motion.div
                        key={title}
                        className={`process-step-row${isReached ? " is-reached" : ""}`}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.4, delay: index * 0.05, ease: EASE_OUT }}
                    >
                        {hasNext && (
                            <span className="step-rail" aria-hidden="true">
                                <span className="step-rail__base" />
                                <motion.span
                                    className="step-rail__fill"
                                    initial={false}
                                    animate={{ scaleY: isSegmentActive ? 1 : 0 }}
                                    transition={{
                                        duration: segmentDuration,
                                        delay: segmentDelay,
                                        ease: EASE_FLOW,
                                    }}
                                />
                            </span>
                        )}

                        <AccordionItem
                            className="acc--process"
                            open={isOpen}
                            onToggle={() => handleToggle(index)}
                            header={
                                <>
                                    <span className="step-number">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>

                                    <motion.span
                                        className="step-icon"
                                        style={{ transitionDelay: `${circleDelay}s` }}
                                        animate={
                                            prefersReducedMotion
                                                ? undefined
                                                : {
                                                    scale: isOpen ? 1.08 : 1,
                                                    rotate: isOpen ? -4 : 0,
                                                }
                                        }
                                        transition={{
                                            ...SPRING_ICON,
                                            delay: isOpen ? circleDelay : 0,
                                        }}
                                    >
                                        <Icon />
                                    </motion.span>

                                    <span className="step-title">{title}</span>
                                </>
                            }
                        >
                            <div className="step-body">
                                <p>{description}</p>
                            </div>
                        </AccordionItem>
                    </motion.div>
                );
            })}
        </div>
    );
}