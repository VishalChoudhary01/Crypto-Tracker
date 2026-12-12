import { useEffect, useRef } from "react";
import { useIconHover } from "@animateicons/react";
import { RefreshCwIcon } from "@animateicons/react/lucide";

export default function RefreshButton({
  onClick,
  isLoading = false,
  className = "",
  label = "Refresh",
  iconOnly = false,
}) {
  const { ref, triggerProps } = useIconHover({ trigger: "hover" });
  const wasLoading = useRef(isLoading);

  useEffect(() => {
    if (isLoading && !wasLoading.current) {
      ref.current?.startAnimation();
    }
    wasLoading.current = isLoading;
  }, [isLoading, ref]);

  const handleClick = (event) => {
    if (isLoading) return;
    ref.current?.startAnimation();
    onClick?.(event);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      onMouseEnter={triggerProps.onMouseEnter}
      onMouseLeave={triggerProps.onMouseLeave}
      disabled={isLoading}
      aria-busy={isLoading}
      aria-label={iconOnly ? (isLoading ? "Refreshing market data" : label) : undefined}
      title={iconOnly ? label : undefined}
      className={`refresh-control crypto-hover-flow inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md border px-3.5 text-[12px] font-medium transition-colors disabled:cursor-wait disabled:opacity-60 ${className}`}
    >
      <span className={`refresh-control-icon inline-flex ${isLoading ? "is-loading" : ""}`}>
        <RefreshCwIcon ref={ref} size={15} />
      </span>
      {!iconOnly && <span>{isLoading ? "Refreshing" : label}</span>}
    </button>
  );
}
