import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "motion/react";
import { useIconHover } from "@animateicons/react";
import { ArrowDownRight, ArrowUpRight, Flame, RefreshCw, TrendingUp } from "lucide-react";
import { BookmarkIcon } from "@animateicons/react/lucide";
import { setCurrency } from "../features/filterSlice";
import { toggleSavedCoin } from "../features/savedCoinsSlice";
import { useGetTrendingCoinsQuery } from "../services/api";
import CustomSelect from "../components/CustomSelect";
import Toast from "../components/Toast";
import Loader from "../components/Loader";

const currencyOptions = [
  { value: "inr", label: "INR · Indian Rupee" },
  { value: "usd", label: "USD · US Dollar" },
  { value: "eur", label: "EUR · Euro" },
  { value: "gbp", label: "GBP · British Pound" },
  { value: "jpy", label: "JPY · Japanese Yen" },
];

const parseAmount = (value) => {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return null;
  const parsed = Number(value.replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
};

const formatPrice = (value, currency) => {
  const amount = parseAmount(value);
  if (amount === null) return "—";
  try {
    return new Intl.NumberFormat(currency === "inr" ? "en-IN" : "en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(amount);
  } catch {
    return String(value);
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
      className={`trending-bookmark inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md transition-colors ${saved ? "is-saved" : ""}`}
    >
      <BookmarkIcon ref={ref} size={17} />
    </button>
  );
};

const TrendingCoins = () => {
  const [showFeedback, setShowFeedback] = useState(null);
  const dispatch = useDispatch();
  const { currency } = useSelector((state) => state.filters);
  const savedCoins = useSelector((state) => state.savedCoins);
  const {
    data: trendingCoins = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetTrendingCoinsQuery();

  const isSaved = (coinId) => savedCoins.some((coin) => coin.id === coinId);

  const transformCoinData = (coin) => ({
    id: coin.id,
    symbol: coin.symbol,
    name: coin.name,
    image: coin.large || coin.thumb,
    current_price: coin.data?.price || 0,
    price_btc: coin.price_btc,
    market_cap: coin.data?.market_cap || "$0",
    total_volume: coin.data?.total_volume || "$0",
    price_change_percentage_24h: coin.data?.price_change_percentage_24h?.usd || 0,
    market_cap_rank: coin.market_cap_rank,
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

  if (isLoading) return <Loader />;

  return (
    <section className="trending-page min-w-0">
      <Toast showFeedback={showFeedback} isSaved={isSaved} />

      <motion.header
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="mb-7 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--accent)]">
            <Flame size={14} strokeWidth={1.8} />
            Market discovery
          </div>
          <h1 className="text-[25px] font-medium leading-tight tracking-[-0.04em] text-[var(--text-primary)] sm:text-[30px]">
            Trending coins
          </h1>
          <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-[var(--text-secondary)]">
            Explore the cryptocurrencies gaining attention across the market.
          </p>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-3 sm:w-auto sm:flex-row sm:items-end">
          <div className="min-w-0 sm:w-[190px]">
            <CustomSelect
              label="Display currency"
              value={currency}
              options={currencyOptions}
              onChange={(value) => dispatch(setCurrency(value))}
            />
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="trending-refresh inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md border px-3.5 text-[12px] font-medium transition-colors disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </motion.header>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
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
          <button type="button" onClick={() => refetch()} className="trending-retry mt-4 rounded-md border px-3.5 py-2 text-[12px] font-medium">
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
            const change = Number(coin.data?.price_change_percentage_24h?.usd ?? 0);
            const positive = change >= 0;
            const saved = isSaved(coin.id);
            return (
              <motion.article
                key={coin.id}
                layout
                initial={{ opacity: 0, y: 9 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(index * 0.025, 0.2) }}
                className="trending-card group min-w-0 rounded-lg border p-4 sm:p-[18px]"
              >
                <div className="mb-5 flex min-w-0 items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative shrink-0">
                      <img
                        src={coin.large || coin.thumb}
                        alt=""
                        loading="lazy"
                        className="h-11 w-11 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-raised)] object-contain p-1"
                      />
                      <span className="absolute -bottom-1 -right-1 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-1 py-0.5 text-[9px] font-medium tabular-nums text-[var(--text-muted)]">
                        #{coin.market_cap_rank ?? "—"}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-[14px] font-medium text-[var(--text-primary)]">{coin.name}</h3>
                      <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">{coin.symbol}</p>
                    </div>
                  </div>
                  <BookmarkAction coin={coin} saved={saved} onToggle={handleSaveCoin} />
                </div>

                <div className="mb-4 border-b border-[var(--border-subtle)] pb-4">
                  <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">Current price</p>
                  <p className="break-all text-[19px] font-medium leading-tight tracking-[-0.025em] tabular-nums text-[var(--text-primary)] sm:text-[21px]">
                    {formatPrice(coin.data?.price, currency)}
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-x-3 gap-y-4">
                  <div className="min-w-0">
                    <dt className="mb-1 text-[10px] text-[var(--text-muted)]">24h change</dt>
                    <dd className={`inline-flex items-center gap-1 text-[12px] font-medium tabular-nums ${positive ? "market-positive" : "market-negative"}`}>
                      {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      {Math.abs(change).toFixed(2)}%
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="mb-1 text-[10px] text-[var(--text-muted)]">Market cap</dt>
                    <dd className="truncate text-[12px] font-medium tabular-nums text-[var(--text-primary)]" title={coin.data?.market_cap || undefined}>
                      {coin.data?.market_cap || "—"}
                    </dd>
                  </div>
                  <div className="col-span-2 min-w-0">
                    <dt className="mb-1 text-[10px] text-[var(--text-muted)]">BTC price</dt>
                    <dd className="truncate font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                      {Number.isFinite(Number(coin.price_btc)) ? Number(coin.price_btc).toFixed(6) : "—"} BTC
                    </dd>
                  </div>
                </dl>
              </motion.article>
            );
          })}
        </motion.div>
      )}
    </section>
  );
};

export default TrendingCoins;
