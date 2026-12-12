import { motion } from "motion/react";

export const tableRowMotionVariants = {
  rest: {
    opacity: 0,
    y: 5,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.18, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: -5,
    transition: { duration: 0.16, ease: "easeOut" },
  },
  hover: {
    transition: { duration: 0.12 },
  },
};

const tablePulseOverlayVariants = {
  rest: {
    opacity: 0,
    backgroundPosition: "100% 0%",
  },
  visible: {
    opacity: 0,
    backgroundPosition: "100% 0%",
  },
  exit: {
    opacity: 0,
    backgroundPosition: "100% 0%",
  },
  hover: {
    opacity: 0.54,
    backgroundPosition: ["100% 0%", "0% 0%"],
    transition: {
      opacity: { duration: 0.24, ease: "easeOut" },
      backgroundPosition: {
        duration: 1.85,
        ease: "linear",
        repeat: Infinity,
        repeatType: "loop",
      },
    },
  },
};

export function TableMotionCell({ children, className = "", pulseAnchor = false, ...props }) {
  return (
    <td
      {...props}
      className={`crypto-table-pulse-cell ${pulseAnchor ? "crypto-table-pulse-anchor" : ""} ${className}`.trim()}
    >
      {pulseAnchor && (
        <motion.span
          aria-hidden="true"
          variants={tablePulseOverlayVariants}
          className="crypto-table-pulse-overlay"
        />
      )}
      <div className="crypto-table-cell-content">{children}</div>
    </td>
  );
}
