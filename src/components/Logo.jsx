import { Activity } from "lucide-react";
import { Link } from "react-router";

export default function Logo() {
  return <Link to="/" className="group inline-flex min-w-0 items-center gap-2.5 text-[var(--text-primary)]" aria-label="CryptoTracker home">
    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent)] transition-colors group-hover:border-[var(--accent)]">
      <Activity size={19} strokeWidth={1.8}/>
    </span>
    <span className="min-w-0 leading-tight">
      <span className="block text-[15px] font-semibold tracking-[-0.035em]">CryptoTracker</span>
      <span className="mt-0.5 hidden text-[9px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] sm:block">Market intelligence</span>
    </span>
  </Link>;
}