export default function Loader({
  variant = "inline",
  label = "Updating market data",
  className = "",
}) {
  const spinner = (
    <span className="market-loader-spinner" aria-hidden="true">
      <span className="market-loader-ring market-loader-ring-outer" />
      <span className="market-loader-ring market-loader-ring-inner" />
    </span>
  );

  if (variant === "page") {
    return (
      <div className={`market-page-loader ${className}`} role="status" aria-live="polite">
        {spinner}
        <span>{label}</span>
      </div>
    );
  }

  return (
    <div className={`market-inline-loader ${className}`} role="status" aria-live="polite">
      {spinner}
      <span>{label}</span>
    </div>
  );
}
