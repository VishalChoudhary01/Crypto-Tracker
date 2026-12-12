import Logo from "./Logo";
export default function Footer() {
  return <footer className="site-footer mt-auto border-t border-[var(--border-subtle)]">
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-4 py-5 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
      <div className="flex min-w-0 flex-wrap items-center gap-3"><Logo size="sm" showTagline={false} /><span aria-hidden="true" className="text-[var(--border-strong)]">·</span><span>Market data powered by CoinGecko</span></div>
      <span>Market information is provided for reference only.</span>
    </div>
  </footer>;
}