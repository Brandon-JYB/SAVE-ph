import { useMemo, useState } from "react";
import { Menu } from "@base-ui/react/menu";
import { AnimatePresence, motion } from "motion/react";

const POPUP_TRANSITION = {
    duration: 0.18,
    ease: [0.22, 1, 0.36, 1],
};

export default function Select({
    id,
    name,
    value,
    defaultValue,
    onValueChange,
    options = [],
    placeholder = "Select an option",
    disabled = false,
    required = false,
    className = "",
    ariaLabel,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
}) {
    const [open, setOpen] = useState(false);
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue ?? "");
    const currentValue = isControlled ? value : internalValue;

    const normalizedOptions = useMemo(
        () =>
            options.map((opt) =>
                typeof opt === "string" || typeof opt === "number"
                    ? { value: String(opt), label: String(opt) }
                    : { ...opt, value: String(opt.value) }
            ),
        [options]
    );

    const selectedOption = normalizedOptions.find(
        (opt) => opt.value === String(currentValue ?? "")
    );

    const handleValueChange = (nextValue, eventDetails) => {
        if (!isControlled) setInternalValue(nextValue);
        onValueChange?.(nextValue, eventDetails);
    };

    return (
        <Menu.Root
            open={open}
            onOpenChange={setOpen}
            disabled={disabled}
            modal={false}
        >
            {name && (
                <input
                    type="hidden"
                    name={name}
                    value={currentValue ?? ""}
                    required={required}
                />
            )}

            <Menu.Trigger
                id={id}
                className={`ui-select__trigger ${className}`.trim()}
                disabled={disabled}
                aria-label={ariaLabel}
                aria-invalid={ariaInvalid || undefined}
                aria-describedby={ariaDescribedBy}
            >
                <span
                    className="ui-select__value"
                    data-placeholder={!selectedOption ? "" : undefined}
                >
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <span className="ui-select__icon" aria-hidden="true">
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M4 6l4 4 4-4" />
                    </svg>
                </span>
            </Menu.Trigger>

            <AnimatePresence>
                {open && (
                    <Menu.Portal>
                        <Menu.Positioner
                            className="ui-select__positioner"
                            sideOffset={6}
                            align="start"
                        >
                            <Menu.Popup
                                render={
                                    <motion.div
                                        className="ui-select__popup"
                                        initial={{ opacity: 0, scale: 0.96, y: -4 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.96, y: -4 }}
                                        transition={POPUP_TRANSITION}
                                    />
                                }
                            >
                                <Menu.RadioGroup
                                    className="ui-select__list"
                                    value={String(currentValue ?? "")}
                                    onValueChange={handleValueChange}
                                >
                                    {normalizedOptions.map((item) => {
                                        const isSelected =
                                            item.value === String(currentValue ?? "");

                                        return (
                                            <Menu.RadioItem
                                                key={item.value}
                                                value={item.value}
                                                disabled={item.disabled}
                                                className="ui-select__item"
                                                data-selected={isSelected ? "" : undefined}
                                            >
                                                <span className="ui-select__item-text">
                                                    {item.label}
                                                </span>
                                                <Menu.RadioItemIndicator
                                                    className="ui-select__check"
                                                    aria-hidden="true"
                                                >
                                                    <svg
                                                        width="15"
                                                        height="15"
                                                        viewBox="0 0 16 16"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2.4"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    >
                                                        <path d="M3.5 8.5l3 3 6-6.5" />
                                                    </svg>
                                                </Menu.RadioItemIndicator>
                                            </Menu.RadioItem>
                                        );
                                    })}
                                </Menu.RadioGroup>
                            </Menu.Popup>
                        </Menu.Positioner>
                    </Menu.Portal>
                )}
            </AnimatePresence>
        </Menu.Root>
    );
}