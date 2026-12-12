export default function Loader({
  variant = "inline",
  label = "Updating market data",
  className = "",
}) {
  if (variant === "page") {
    return (
      <div className={`market-page-loader ${className}`} role="status" aria-live="polite">
        <span className="market-loader-spinner" aria-hidden="true" />
        <span>{label}</span>
      </div>
    );
  }

  return (
    <div className={`market-inline-loader ${className}`} role="status" aria-live="polite">
      <span className="market-loader-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
