import { useState } from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { motion } from "motion/react";

export default function Checkbox({
    checked,
    defaultChecked = false,
    onCheckedChange,
    onChange,
    name,
    value,
    required,
    disabled = false,
    id,
    className = "",
    children,
    ...rest
}) {
    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = useState(Boolean(defaultChecked));
    const isChecked = isControlled ? Boolean(checked) : internalChecked;

    const handleCheckedChange = (nextChecked, eventDetails) => {
        if (!isControlled) {
            setInternalChecked(nextChecked);
        }
        onCheckedChange?.(nextChecked, eventDetails);
        onChange?.({ target: { checked: nextChecked, name, value } });
    };

    const control = (
        <BaseCheckbox.Root
            id={id}
            checked={isChecked}
            onCheckedChange={handleCheckedChange}
            name={name}
            value={value}
            required={required}
            disabled={disabled}
            className={`ui-checkbox__box ${children ? "" : className}`.trim()}
            {...rest}
        >
            <BaseCheckbox.Indicator keepMounted className="ui-checkbox__indicator">
                <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="ui-checkbox__svg"
                >
                    <motion.path
                        d="M5 12.5L9.5 17L19 7.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={false}
                        animate={{
                            pathLength: isChecked ? 1 : 0,
                            opacity: isChecked ? 1 : 0,
                        }}
                        transition={{
                            pathLength: {
                                duration: isChecked ? 0.24 : 0.14,
                                ease: [0.22, 1, 0.36, 1],
                            },
                            opacity: {
                                duration: 0.1,
                            },
                        }}
                    />
                </svg>
            </BaseCheckbox.Indicator>
        </BaseCheckbox.Root>
    );

    if (!children) return control;

    return (
        <label
            className={`ui-checkbox ${disabled ? "is-disabled" : ""} ${className}`.trim()}
        >
            {control}
            <span className="ui-checkbox__label">{children}</span>
        </label>
    );
}