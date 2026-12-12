import { motion, useReducedMotion } from "motion/react";

const markVariants = {
  idle: { scale: 1 },
  hover: {
    scale: 1.025,
    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
  },
  loading: {
    scale: [0.96, 1.035, 0.96],
    transition: { duration: 2.8, repeat: Infinity, ease: "easeInOut" },
  },
};

const signalLineVariants = {
  idle: { pathLength: 1, opacity: 0.76 },
  hover: {
    pathLength: 1,
    opacity: 1,
    transition: { duration: 0.28, ease: "easeOut" },
  },
  loading: {
    pathLength: [0.72, 1, 0.72],
    opacity: [0.58, 1, 0.58],
    transition: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
  },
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
  loading: {
    cx: [12.2, 16.5, 18.9, 22.1, 24.7, 27.7, 12.2],
    cy: [21.6, 21.6, 16.5, 24.3, 20.2, 20.2, 21.6],
    opacity: [0, 1, 1, 1, 0.9, 1, 0],
    transition: {
      duration: 2.4,
      ease: "easeInOut",
      repeat: Infinity,
      times: [0, 0.12, 0.3, 0.52, 0.72, 0.88, 1],
    },
  },
};

export default function BrandMark({
  className = "",
  mode = "idle",
  interactive = false,
}) {
  const prefersReducedMotion = useReducedMotion();
  const activeMode = prefersReducedMotion && mode === "loading" ? "idle" : mode;

  return (
    <motion.svg
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      variants={markVariants}
      initial="idle"
      animate={activeMode}
      whileHover={interactive && !prefersReducedMotion ? "hover" : undefined}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M29.4 11.1C26.7 8.4 23.1 6.8 19 6.8C11.7 6.8 6.2 12.6 6.2 20S11.7 33.2 19 33.2c4.1 0 7.7-1.6 10.4-4.3"
        stroke="currentColor"
        strokeWidth="2.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <motion.path
        d="M12.2 21.6h4.3l2.4-5.1 3.2 7.8 2.3-4.1h3.3"
        stroke="var(--text-primary)"
        strokeWidth="2.05"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={signalLineVariants}
      />
      <motion.circle
        r="1.65"
        fill="currentColor"
        variants={signalDotVariants}
      />
    </motion.svg>
  );
}
