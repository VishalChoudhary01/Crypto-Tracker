import { motion, useReducedMotion } from "motion/react";
import BrandMark from "./BrandMark";

export default function Loader({
  variant = "inline",
  label = "Updating market data",
  className = "",
}) {
  const prefersReducedMotion = useReducedMotion();

  if (variant === "page") {
    const staticMotion = prefersReducedMotion;
    return (
      <motion.div
        className={`market-page-loader ${className}`}
        role="status"
        aria-live="polite"
        aria-label={label}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: staticMotion ? 0.12 : 0.34, ease: "easeOut" }}
      >
        <div className="market-loader-visual" aria-hidden="true">
          <motion.div
            className="market-loader-orbit market-loader-orbit-outer"
            animate={staticMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 14, ease: "linear", repeat: Infinity }}
          />
          <motion.div
            className="market-loader-orbit market-loader-orbit-inner"
            animate={staticMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 9.5, ease: "linear", repeat: Infinity }}
          />
          <motion.div
            className="market-loader-core"
            animate={staticMotion ? undefined : { scale: [0.985, 1.025, 0.985] }}
            transition={{ duration: 3.8, ease: "easeInOut", repeat: Infinity }}
          >
            <BrandMark
              mode={staticMotion ? "idle" : "loading"}
              className="market-loader-brand-mark"
            />
          </motion.div>
        </div>

        <div className="market-loader-copy">
          <span className="market-loader-eyebrow">MARKET INTELLIGENCE</span>
          <h1 className="market-loader-title">CryptoTracker</h1>
          <p className="market-loader-caption">{label}</p>
          <span className="market-loader-progress" aria-hidden="true">
            <motion.span
              className="market-loader-progress-fill"
              animate={staticMotion ? undefined : { x: ["-120%", "340%"] }}
              transition={{ duration: 1.9, ease: "easeInOut", repeat: Infinity }}
            />
          </span>
        </div>
      </motion.div>
    );
  }

  return (
    <div className={`market-inline-loader ${className}`} role="status" aria-live="polite">
      <span className="market-loader-spinner" aria-hidden="true">
        <span className="market-loader-ring market-loader-ring-outer" />
        <span className="market-loader-ring market-loader-ring-inner" />
      </span>
      <span>{label}</span>
    </div>
  );
}
