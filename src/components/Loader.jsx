import { motion, useReducedMotion } from "motion/react";
import BrandMark from "./BrandMark";

export default function Loader({
  variant = "inline",
  label = "Updating market data",
  className = "",
}) {
  const prefersReducedMotion = useReducedMotion();

  if (variant === "page") {
    return (
      <motion.div
        className={`market-page-loader ${className}`}
        role="status"
        aria-live="polite"
        aria-label={label}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.1 : 0.22, ease: "easeOut" }}
      >
        <div className="market-loader-visual" aria-hidden="true">
          <motion.span
            className="market-loader-orbit market-loader-orbit-outer"
            animate={prefersReducedMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 2.4, ease: "linear", repeat: Infinity }}
          />
          <motion.span
            className="market-loader-orbit market-loader-orbit-inner"
            animate={prefersReducedMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 1.65, ease: "linear", repeat: Infinity }}
          />
          <motion.div
            className="market-loader-core"
            animate={prefersReducedMotion ? undefined : { scale: [0.97, 1.035, 0.97] }}
            transition={{ duration: 1.9, ease: "easeInOut", repeat: Infinity }}
          >
            <BrandMark
              mode={prefersReducedMotion ? "idle" : "loading"}
              className="market-loader-brand-mark"
            />
          </motion.div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className={`market-inline-loader ${className}`} role="status" aria-live="polite">
      <span className="market-loader-spinner" aria-hidden="true">
        <span className="market-inline-ring market-inline-ring-outer" />
        <span className="market-inline-ring market-inline-ring-inner" />
      </span>
      <span>{label}</span>
    </div>
  );
}
