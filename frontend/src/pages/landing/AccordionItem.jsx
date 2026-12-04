import { useId } from "react";
import UseAnimations from "react-useanimations";
import plusToX from "react-useanimations/lib/plusToX";

export default function AccordionItem({ className = "", header, open, onToggle, children }) {
    const panelId = useId();

    return (
        <div className={`acc ${className}${open ? " is-open" : ""}`}>
            <button
                type="button"
                className="acc__head"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={onToggle}
            >
                <span className="acc__label">{header}</span>
                <span className="acc__toggle" aria-hidden="true">
                    <UseAnimations
                        animation={plusToX}
                        size={32}
                        reverse={open}
                        strokeColor="currentColor"
                        wrapperStyle={{ pointerEvents: "none" }}
                    />
                </span>
            </button>

            <div className="acc__panel" id={panelId}>
                <div className="acc__inner">{children}</div>
            </div>
        </div>
    );
}