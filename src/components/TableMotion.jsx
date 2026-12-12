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
    transition: {
      staggerChildren: 0.065,
      delayChildren: 0.02,
    },
  },
};

export const tableCellMotionVariants = {
  rest: {
    backgroundPosition: "100% 0%",
  },
  visible: {
    backgroundPosition: "100% 0%",
  },
  exit: {
    backgroundPosition: "100% 0%",
  },
  hover: {
    backgroundPosition: ["100% 0%", "0% 0%"],
    transition: {
      duration: 0.92,
      ease: "linear",
      repeat: Infinity,
      repeatType: "loop",
    },
  },
};

export function TableMotionCell({ children, className = "", ...props }) {
  return (
    <motion.td
      {...props}
      variants={tableCellMotionVariants}
      className={`crypto-table-pulse-cell ${className}`.trim()}
    >
      {children}
    </motion.td>
  );
}
