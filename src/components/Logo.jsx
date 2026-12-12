import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";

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

const signalDotVariants = {
  idle: { cx: 12.2, cy: 21.6, opacity: 0 },
  hover: {
    cx: [12.2, 16.5, 18.9, 22.1, 24.7, 27.7],
    cy: [21.6, 21.6, 16.5, 24.3, 20.2, 20.2],
    opacity: [0, 1, 1, 1, 0.9, 0],
    transition: {
      duration: 0.68,
      ease: [0.22, 1, 0.36, 1],
      times: [0, 0.12, 0.32, 0.6, 0.82, 1],
    },
  },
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
        <svg
          viewBox="0 0 40 40"
          className="h-full w-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M29.4 11.1C26.7 8.4 23.1 6.8 19 6.8C11.7 6.8 6.2 12.6 6.2 20S11.7 33.2 19 33.2c4.1 0 7.7-1.6 10.4-4.3"
            stroke="currentColor"
            strokeWidth="2.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12.2 21.6h4.3l2.4-5.1 3.2 7.8 2.3-4.1h3.3"
            stroke="var(--text-primary)"
            strokeOpacity="0.76"
            strokeWidth="2.05"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <motion.circle
            r="1.65"
            fill="currentColor"
            variants={signalDotVariants}
          />
        </svg>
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
