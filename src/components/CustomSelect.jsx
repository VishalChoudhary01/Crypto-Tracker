import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";

export default function CustomSelect({
  label,
  value,
  options,
  onChange,
  className = "",
  triggerClassName = "",
}) {
  const id = useId();
  const rootRef = useRef(null);
  const optionRefs = useRef([]);
  const [isOpen, setIsOpen] = useState(false);
  const [menuPlacement, setMenuPlacement] = useState("bottom");
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const selectedOption = options[selectedIndex];

  useEffect(() => {
    if (!isOpen) return undefined;

    const updatePlacement = () => {
      const bounds = rootRef.current?.getBoundingClientRect();
      if (!bounds) return;

      const estimatedMenuHeight = Math.min(options.length * 40 + 2, 288);
      const roomBelow = window.innerHeight - bounds.bottom - 14;
      const roomAbove = bounds.top - 14;
      setMenuPlacement(
        roomBelow < estimatedMenuHeight && roomAbove > roomBelow ? "top" : "bottom"
      );
    };

    updatePlacement();
    window.addEventListener("resize", updatePlacement);
    return () => window.removeEventListener("resize", updatePlacement);
  }, [isOpen, options.length]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    optionRefs.current[activeIndex]?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex, isOpen]);

  const chooseOption = (option) => {
    onChange(option.value);
    setIsOpen(false);
  };

  const handleTriggerKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Home" && isOpen) {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End" && isOpen) {
      event.preventDefault();
      setActiveIndex(options.length - 1);
    } else if ((event.key === "Enter" || event.key === " ") && isOpen) {
      event.preventDefault();
      chooseOption(options[activeIndex] ?? selectedOption);
    } else if (event.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={rootRef} className={`relative min-w-0 ${className}`}>
      {label && (
        <span className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
          {label}
        </span>
      )}
      <button
        type="button"
        id={`${id}-trigger`}
        className={`custom-select-trigger crypto-hover-flow group flex min-h-11 w-full min-w-0 items-center justify-between gap-3 rounded-md border px-3 text-left text-[13px] transition-colors ${triggerClassName}`}
        aria-label={label ? undefined : "Select an option"}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${id}-listbox`}
        onClick={() => {
          setActiveIndex(selectedIndex);
          setIsOpen((open) => !open);
        }}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="min-w-0 truncate font-medium text-[var(--text-primary)]">
          {selectedOption?.label ?? "Choose an option"}
        </span>
        <motion.span
          className="inline-flex shrink-0 text-[var(--text-muted)]"
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          aria-hidden="true"
        >
          <ChevronDown size={16} strokeWidth={1.8} />
        </motion.span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={`${id}-listbox`}
            role="listbox"
            aria-labelledby={`${id}-trigger`}
            data-lenis-prevent
            className={`custom-select-menu themed-scrollbar absolute left-0 right-0 z-[80] overflow-y-auto rounded-md border shadow-xl ${menuPlacement === "top" ? "bottom-[calc(100%+7px)]" : "top-[calc(100%+7px)]"}`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              const isActive = index === activeIndex;
              return (
                <button
                  key={option.value}
                  ref={(node) => { optionRefs.current[index] = node; }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`custom-select-option crypto-hover-flow flex min-h-10 w-full items-center justify-between gap-3 px-3.5 text-left text-[13px] transition-colors ${index > 0 ? "border-t border-[var(--border-subtle)]" : ""} ${isSelected ? "is-selected font-medium" : "font-normal"} ${isActive ? "is-active" : ""}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => chooseOption(option)}
                >
                  <span className="min-w-0 truncate">{option.label}</span>
                  {isSelected && <Check size={15} className="shrink-0 text-[var(--accent)]" strokeWidth={2} />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
