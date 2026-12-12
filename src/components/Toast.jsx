import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BookmarkX, Check, X } from "lucide-react";

export default function Toast({ showFeedback, isSaved }) {
  const reduceMotion = useReducedMotion();
  const saved = Boolean(showFeedback && isSaved?.(showFeedback));

  return (
    <AnimatePresence initial={false}>
      {showFeedback && (
        <motion.div
          key={String(showFeedback)}
          className="market-toast-position"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 14, y: -5 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 10, y: -4 }}
          transition={{ duration: reduceMotion ? 0.12 : 0.2, ease: "easeOut" }}
        >
          <div className={`market-toast ${saved ? "is-success" : "is-removed"}`}>
            <span className="market-toast-icon" aria-hidden="true">
              {saved ? <Check size={16} strokeWidth={2.2} /> : <BookmarkX size={15} strokeWidth={1.8} />}
            </span>
            <span className="market-toast-copy">
              <span className="market-toast-title">
                {saved ? "Added to watchlist" : "Removed from watchlist"}
              </span>
              <span className="market-toast-description">
                {saved ? "This asset is now in your saved coins." : "This asset is no longer saved."}
              </span>
            </span>
            <span className="market-toast-dismiss-mark" aria-hidden="true">
              <X size={13} />
            </span>
            {!reduceMotion && (
              <motion.span
                className={`market-toast-progress ${saved ? "is-success" : "is-removed"}`}
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 1.1, ease: "linear" }}
                aria-hidden="true"
              />
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
