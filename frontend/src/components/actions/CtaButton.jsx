import { PageLink } from "../motion/PageTransition";
import UseAnimations from "react-useanimations";
import arrowRight from "react-useanimations/lib/arrowRight";
import arrowLeft from "react-useanimations/lib/arrowLeft";

export default function CtaButton({
    to,
    type = "button",
    size = "lg",
    variant = "primary",
    direction = "right",
    baseClass = "cta-btn",
    textClass = `${baseClass}__text`,
    iconClass = `${baseClass}__icon`,
    className = "",
    iconSize,
    disabled = false,
    onMouseEnter,
    onMouseLeave,
    onClick,
    children,
    ...rest
}) {
    const isLeft = direction === "left";
    const resolvedIconSize = iconSize ?? (size === "sm" ? 24 : 32);
    const classes = [
        baseClass,
        size === "sm" && `${baseClass}--sm`,
        variant === "ghost" && `${baseClass}--ghost`,
        isLeft && `${baseClass}--left`,
        className,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <UseAnimations
            animation={isLeft ? arrowLeft : arrowRight}
            size={resolvedIconSize}
            render={(eventProps, animationProps) => {
                const sharedHandlers = {
                    onMouseEnter: (e) => {
                        eventProps.onMouseEnter?.(e);
                        onMouseEnter?.(e);
                    },
                    onMouseLeave: (e) => {
                        eventProps.onMouseLeave?.(e);
                        onMouseLeave?.(e);
                    },
                    onClick: (e) => {
                        eventProps.onClick?.(e);
                        onClick?.(e);
                    },
                };

                const textEl = <span className={textClass}>{children}</span>;
                const iconEl = (
                    <span className={`cta-icon ${iconClass}`} aria-hidden="true">
                        <span
                            {...animationProps}
                            style={{
                                ...animationProps?.style,
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        />
                    </span>
                );

                const content = isLeft ? (
                    <>
                        {iconEl}
                        {textEl}
                    </>
                ) : (
                    <>
                        {textEl}
                        {iconEl}
                    </>
                );

                if (to) {
                    return (
                        <PageLink
                            to={to}
                            className={classes}
                            {...sharedHandlers}
                            {...rest}
                        >
                            {content}
                        </PageLink>
                    );
                }

                return (
                    <button
                        type={type}
                        className={classes}
                        disabled={disabled}
                        {...sharedHandlers}
                        {...rest}
                    >
                        {content}
                    </button>
                );
            }}
        />
    );
}