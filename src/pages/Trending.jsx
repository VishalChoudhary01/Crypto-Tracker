import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "motion/react";
import { useIconHover } from "@animateicons/react";
import { ArrowDownRight, ArrowUpRight, Flame, TrendingUp } from "lucide-react";
import { BookmarkIcon } from "@animateicons/react/lucide";
import { BookmarkCheckIcon } from "../components/icons/BookmarkCheckIcon";
import { setCurrency } from "../features/filterSlice";
import { toggleSavedCoin } from "../features/savedCoinsSlice";
import { useGetTrendingCoinsQuery } from "../services/api";
import CustomSelect from "../components/CustomSelect";
import Toast from "../components/Toast";
import Loader from "../components/Loader";
import RefreshButton from "../components/RefreshButton";

const currencyOptions = [
  { value: "inr", label: "INR · Indian Rupee" },
  { value: "usd", label: "USD · US Dollar" },
  { value: "eur", label: "EUR · Euro" },
  { value: "gbp", label: "GBP · British Pound" },
];

const parseAmount = (value) => {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return null;
  const parsed = Number(value.replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
};

const currencyLocale = (currency) => currency === "inr" ? "en-IN" : "en-US";

const formatPrice = (value, currency) => {
  const amount = parseAmount(value);
  if (amount === null) return "—";
  try {
    return new Intl.NumberFormat(currencyLocale(currency), {
      style: "currency",
      currency: currency.toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: amount > 0 && amount < 1 ? 8 : 2,
    }).format(amount);
  } catch {
    return "—";
  }
};

const formatCompactCurrency = (value, currency) => {
  const amount = parseAmount(value);
  if (amount === null) return "—";
  try {
    return new Intl.NumberFormat(currencyLocale(currency), {
      style: "currency",
      currency: currency.toUpperCase(),
      notation: "compact",
      compactDisplay: "short",
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return "—";
  }
};

const BookmarkAction = ({ coin, saved, onToggle }) => {
  const { ref, triggerProps } = useIconHover({ trigger: "hover" });
  const previousSaved = useRef(saved);

  useEffect(() => {
    if (previousSaved.current !== saved) {
      ref.current?.startAnimation();
      previousSaved.current = saved;
    }
  }, [saved, ref]);

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onToggle(coin);
      }}
      onMouseEnter={triggerProps.onMouseEnter}
      onMouseLeave={triggerProps.onMouseLeave}
      aria-label={saved ? `Remove ${coin.name} from saved coins` : `Save ${coin.name}`}
      aria-pressed={saved}
      className={`trending-bookmark crypto-hover-flow inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md transition-colors ${saved ? "is-saved" : ""}`}
    >
      {saved ? (
        <BookmarkCheckIcon ref={ref} size={17} />
      ) : (
        <BookmarkIcon ref={ref} size={17} />
      )}
    </button>
  );
};

const TrendingCoins = () => {
  const [showFeedback, setShowFeedback] = useState(null);
  const dispatch = useDispatch();
  const { currency } = useSelector((state) => state.filters);
  const savedCoins = useSelector((state) => state.savedCoins);
  const {
    currentData: currentTrendingCoins,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetTrendingCoinsQuery(currency);

  const isSaved = (coinId) => savedCoins.some((coin) => coin.id === coinId);

  const transformCoinData = (coin) => ({
    id: coin.id,
    symbol: coin.symbol,
    name: coin.name,
    image: coin.large || coin.thumb,
    current_price: coin.market_quote?.current_price ?? 0,
    price_btc: coin.price_btc,
    market_cap: coin.market_quote?.market_cap ?? 0,
    total_volume: coin.market_quote?.total_volume ?? 0,
    price_change_percentage_24h: coin.market_quote?.price_change_percentage_24h ?? 0,
    market_cap_rank: coin.market_quote?.market_cap_rank ?? coin.market_cap_rank,
    currency,
  });

  const handleSaveCoin = (coin) => {
    dispatch(toggleSavedCoin(transformCoinData(coin)));
    setShowFeedback(coin.id);
  };

  useEffect(() => {
    if (!showFeedback) return undefined;
    const timeout = window.setTimeout(() => setShowFeedback(null), 1100);
    return () => window.clearTimeout(timeout);
  }, [showFeedback]);

  const trendingCoins = currentTrendingCoins ?? [];
  const isInitialLoading = isLoading || (isFetching && !currentTrendingCoins);

  return (
    <>
      <AnimatePresence>
        {isInitialLoading && (
          <Loader key="trending-initial-loader" variant="page" label="Connecting to trending market signals" />
        )}
      </AnimatePresence>
      <section className="trending-page min-w-0">
      <Toast showFeedback={showFeedback} isSaved={isSaved} />

      <motion.header
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="page-intro-layout page-controls-layer mb-7 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="min-w-0 page-intro-copy">
          <div className="mb-2 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--accent)]">
            <Flame size={14} strokeWidth={1.8} />
            Market discovery
          </div>
          <h1 className="page-intro-title">
            Trending coins
          </h1>
        </div>

        <div className="page-control-surface trending-toolbar grid w-full min-w-0 grid-cols-[minmax(0,1fr)_44px] items-end gap-2.5 sm:w-auto">
          <div className="trending-currency-control min-w-0">
            <CustomSelect
              label="Display currency"
              value={currency}
              options={currencyOptions}
              onChange={(value) => dispatch(setCurrency(value))}
            />
          </div>
          <RefreshButton onClick={refetch} isLoading={isFetching} iconOnly className="trending-refresh" />
        </div>
      </motion.header>

      <div className="page-section-heading mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <TrendingUp size={15} className="shrink-0 text-[var(--text-muted)]" />
          <h2 className="text-[13px] font-medium text-[var(--text-primary)]">Popular right now</h2>
          <span className="rounded-[4px] border border-[var(--border-subtle)] px-1.5 py-0.5 text-[10px] tabular-nums text-[var(--text-muted)]">
            {trendingCoins.length} assets
          </span>
        </div>
        <span className="text-[11px] text-[var(--text-muted)]">CoinGecko trending index</span>
      </div>

      {isError ? (
        <div className="trending-empty rounded-lg border px-5 py-12 text-center">
          <p className="text-[13px] font-medium text-[var(--text-primary)]">Trending data is unavailable</p>
          <p className="mt-1 text-[12px] text-[var(--text-secondary)]">Please try refreshing the market data.</p>
          <button type="button" onClick={() => refetch()} className="trending-retry crypto-hover-flow mt-4 rounded-md border px-3.5 py-2 text-[12px] font-medium">
            Try again
          </button>
        </div>
      ) : trendingCoins.length === 0 ? (
        <div className="trending-empty rounded-lg border px-5 py-12 text-center">
          <p className="text-[13px] font-medium text-[var(--text-primary)]">No trending assets to show</p>
          <p className="mt-1 text-[12px] text-[var(--text-secondary)]">Check back when the market index updates.</p>
        </div>
      ) : (
        <motion.div
          layout
          className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
        >
          {trendingCoins.map((coin, index) => {
            const quote = coin.market_quote;
            const change = Number(quote?.price_change_percentage_24h ?? 0);
            const positive = change >= 0;
            const saved = isSaved(coin.id);
            return (
              <motion.article
                key={coin.id}
                layout
                initial={{ opacity: 0, y: 9 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(index * 0.025, 0.2) }}
                className="trending-card group relative isolate min-w-0 overflow-hidden rounded-lg border p-4 sm:p-[18px]"
              >
                <div className="trending-card-content crypto-hover-flow">
                  <div className="trending-card-header mb-6 flex min-w-0 items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="trending-asset-icon shrink-0">
                        <img
                          src={coin.large || coin.thumb}
                          alt=""
                          loading="lazy"
                          className="h-full w-full rounded-full bg-[var(--surface-raised)] object-contain p-1.5"
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-[14px] font-medium tracking-[-0.015em] text-[var(--text-primary)]">{coin.name}</h3>
                        <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.13em] text-[var(--text-muted)]">{coin.symbol}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="trending-rank" aria-label={`Market cap rank ${coin.market_cap_rank ?? "unranked"}`}>
                        #{coin.market_cap_rank ?? "—"}
                      </span>
                      <BookmarkAction coin={coin} saved={saved} onToggle={handleSaveCoin} />
                    </div>
                  </div>

                  <div className="trending-price-row mb-5 flex min-w-0 items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="trending-meta-label mb-1.5">Market price <span>· {currency.toUpperCase()}</span></p>
                      <p className="trending-price-value truncate tabular-nums text-[var(--text-primary)]">
                        {formatPrice(quote?.current_price, currency)}
                      </p>
                    </div>
                    <div className={`trending-change shrink-0 ${positive ? "is-positive" : "is-negative"}`}>
                      {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      <span className="tabular-nums">{Math.abs(change).toFixed(2)}%</span>
                      <span className="trending-change-period">24h</span>
                    </div>
                  </div>

                  <div className="trending-card-divider" />

                  <dl className="trending-metrics grid grid-cols-2 gap-4 pt-4">
                    <div className="min-w-0">
                      <dt className="trending-meta-label mb-1.5">Market cap</dt>
                      <dd className="truncate text-[12px] font-medium tabular-nums text-[var(--text-primary)]" title={formatPrice(quote?.market_cap, currency)}>
                        {formatCompactCurrency(quote?.market_cap, currency)}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="trending-meta-label mb-1.5">BTC price</dt>
                      <dd className="truncate font-mono text-[11px] tabular-nums text-[var(--text-secondary)]" title={coin.price_btc ? String(coin.price_btc) + " BTC" : undefined}>
                        {Number.isFinite(Number(coin.price_btc)) ? Number(coin.price_btc).toFixed(6) : "—"} <span className="text-[10px] text-[var(--text-muted)]">BTC</span>
                      </dd>
                    </div>
                  </dl>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      )}
      </section>
    </>
  );
};

export default TrendingCoins;
