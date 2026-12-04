import { LayoutGroup, motion } from "motion/react";
import { PageLink } from "./PageTransition";

const MotionPageLink = motion.create(PageLink);

const PILL_SPRING = {
    type: "spring",
    stiffness: 420,
    damping: 34,
    mass: 0.8,
};

const FOCUS_ANIMATION = {
    scale: 1.03,
    transition: { duration: 0.15, ease: [0.22, 1, 0.36, 1] },
};

export default function TabSelect({
    id,
    layoutId,
    items,
    activeId,
    onSelect,
    role = "tablist",
    ariaLabel,
    className = "",
    tabClassName = "",
    labelClassName = "",
    indicatorClassName = "",
    trailing = null,
}) {
    return (
        <LayoutGroup id={layoutId}>
            <div
                id={id}
                className={className}
                role={role}
                aria-label={ariaLabel}
            >
                {items.map((item) => {
                    const isActive = activeId === item.id;
                    const sharedProps = {
                        className: `${tabClassName}${isActive ? " is-active" : ""}`.trim(),
                        whileFocus: FOCUS_ANIMATION,
                        onTap: () => onSelect?.(item.id),
                    };

                    const content = (
                        <>
                            {isActive && (
                                <motion.span
                                    layoutId={layoutId}
                                    className={indicatorClassName}
                                    transition={PILL_SPRING}
                                    aria-hidden="true"
                                />
                            )}
                            <span className={labelClassName}>{item.label}</span>
                        </>
                    );

                    if (item.to) {
                        return (
                            <MotionPageLink
                                key={item.id}
                                to={item.to}
                                aria-current={isActive ? "page" : undefined}
                                {...sharedProps}
                            >
                                {content}
                            </MotionPageLink>
                        );
                    }

                    return (
                        <motion.button
                            key={item.id}
                            type="button"
                            role={role === "tablist" ? "tab" : undefined}
                            aria-selected={role === "tablist" ? isActive : undefined}
                            aria-pressed={role !== "tablist" ? isActive : undefined}
                            {...sharedProps}
                        >
                            {content}
                        </motion.button>
                    );
                })}

                {trailing}
            </div>
        </LayoutGroup>
    );
}