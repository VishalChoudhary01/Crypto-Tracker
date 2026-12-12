import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import BrandMark from "./BrandMark";

const markSizes = {
  sm: "h-8 w-8",
  md: "h-9 w-9",
  lg: "h-10 w-10",
};

const logoMotionVariants = {
  idle: { scale: 1 },
  hover: {
    scale: 1.035,
    transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
  },
  tap: { scale: 0.985, transition: { duration: 0.14 } },
};

export default function Logo({
  variant = "full",
  size = "md",
  showTagline = false,
  className = "",
}) {
  const prefersReducedMotion = useReducedMotion();
  const showWordmark = variant !== "mark";
  const compactOnNarrowScreens = variant === "responsive";

  return (
    <Link
      to="/"
      aria-label="CryptoTracker home"
      className={`brand-logo group inline-flex min-w-0 items-center gap-2.5 text-[var(--text-primary)] ${className}`.trim()}
    >
      <motion.span
        aria-hidden="true"
        variants={logoMotionVariants}
        initial="idle"
        animate="idle"
        whileHover={prefersReducedMotion ? undefined : "hover"}
        whileTap={prefersReducedMotion ? undefined : "tap"}
        className={`brand-logo-mark inline-flex shrink-0 items-center justify-center text-[var(--accent)] ${markSizes[size] ?? markSizes.md}`}
      >
        <BrandMark className="h-full w-full" interactive />
      </motion.span>

      {showWordmark && (
        <span className={`brand-logo-copy min-w-0 leading-none ${compactOnNarrowScreens ? "max-[380px]:hidden" : ""}`}>
          <span className={`brand-logo-wordmark block whitespace-nowrap font-semibold tracking-[-0.045em] ${size === "sm" ? "text-[14px]" : size === "lg" ? "text-[17px]" : "text-[15px]"}`}>
            CryptoTracker
          </span>
          {showTagline && (
            <span className="mt-1 hidden text-[9px] font-medium uppercase tracking-[0.15em] text-[var(--text-muted)] sm:block">
              Market intelligence
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
