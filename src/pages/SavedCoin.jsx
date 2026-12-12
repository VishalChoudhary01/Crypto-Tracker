import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useIconHover } from "@animateicons/react";
import { BookmarkIcon, ChartNoAxesCombinedIcon, Trash2Icon } from "@animateicons/react/lucide";
import { Link } from "react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Search,
} from "lucide-react";
import { setCurrency } from "../features/filterSlice";
import { toggleSavedCoin } from "../features/savedCoinsSlice";
import CustomSelect from "../components/CustomSelect";
import { useGetAllCoinsQuery } from "../services/api";
import Toast from "../components/Toast";
import RefreshButton from "../components/RefreshButton";
import { TableMotionCell, tableRowMotionVariants } from "../components/TableMotion";

const formatCurrency = (value, currency, maximumFractionDigits) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";

  try {
    return new Intl.NumberFormat(currency === "inr" ? "en-IN" : "en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      minimumFractionDigits: maximumFractionDigits === 0 ? 0 : 2,
      maximumFractionDigits,
    }).format(amount);
  } catch {
    return "—";
  }
};

const formatPrice = (value, currency) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return formatCurrency(amount, currency, amount > 0 && amount < 1 ? 8 : 2);
};

const formatCompactCurrency = (value, currency) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";

  try {
    return new Intl.NumberFormat(currency === "inr" ? "en-IN" : "en-US", {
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

const formatChange = (value) => {
  const change = Number(value);
  if (!Number.isFinite(change)) return "—";
  return `${change > 0 ? "+" : ""}${change.toFixed(2)}%`;
};

const currencyOptions = [
  { value: "inr", label: "INR · Indian Rupee" },
  { value: "usd", label: "USD · US Dollar" },
  { value: "eur", label: "EUR · Euro" },
  { value: "gbp", label: "GBP · British Pound" },
];

const sortOptions = [
  { value: "saved_order", label: "Recently saved" },
  { value: "market_cap_desc", label: "Market cap · Highest" },
  { value: "market_cap_asc", label: "Market cap · Lowest" },
  { value: "price_desc", label: "Price · Highest" },
  { value: "price_asc", label: "Price · Lowest" },
  { value: "volume_desc", label: "Volume · Highest" },
  { value: "volume_asc", label: "Volume · Lowest" },
  { value: "change_desc", label: "24h change · Best" },
  { value: "change_asc", label: "24h change · Lowest" },
  { value: "rank_asc", label: "Market rank · Best" },
  { value: "name_asc", label: "Asset name · A–Z" },
];

function AnimatedSectionIcon({ Icon, size = 14, className = "" }) {
  const { ref, triggerProps } = useIconHover({ trigger: "hover" });

  return (
    <span
      className={`inline-flex shrink-0 ${className}`}
      onMouseEnter={triggerProps.onMouseEnter}
      onMouseLeave={triggerProps.onMouseLeave}
      aria-hidden="true"
    >
      <Icon ref={ref} size={size} />
    </span>
  );
}

function AnimatedTrashIcon() {
  const { ref, triggerProps } = useIconHover({ trigger: "hover" });

  return (
    <span
      className="inline-flex"
      onMouseEnter={triggerProps.onMouseEnter}
      onMouseLeave={triggerProps.onMouseLeave}
      onClick={() => ref.current?.startAnimation()}
      aria-hidden="true"
    >
      <Trash2Icon ref={ref} size={16} />
    </span>
  );
}


function SavedAssetRow({ coin, onRemove }) {
  const prefersReducedMotion = useReducedMotion();
  const change = Number(coin.price_change_percentage_24h);
  const hasChange = Number.isFinite(change);
  const positive = hasChange && change >= 0;

  return (
    <motion.tr
      layout
      variants={tableRowMotionVariants}
      initial="rest"
      animate="visible"
      exit="exit"
      whileHover={prefersReducedMotion ? undefined : "hover"}
      transition={{ layout: { duration: 0.18, ease: "easeOut" } }}
      className="saved-table-row"
    >
      <TableMotionCell pulseAnchor className="saved-rank-cell tabular-nums">#{coin.market_cap_rank ?? "—"}</TableMotionCell>
      <TableMotionCell>
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={coin.image}
            alt=""
            loading="lazy"
            className="saved-asset-image h-9 w-9 shrink-0 rounded-full object-contain p-1.5"
          />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">{coin.name}</p>
            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">{coin.symbol}</p>
          </div>
        </div>
      </TableMotionCell>
      <TableMotionCell className="whitespace-nowrap text-right text-[12px] font-medium tabular-nums text-[var(--text-primary)]">
        {formatPrice(coin.current_price, coin.currency)}
      </TableMotionCell>
      <TableMotionCell className="text-right">
        {hasChange ? (
          <span className={`inline-flex items-center justify-end gap-1 whitespace-nowrap text-[12px] font-medium tabular-nums ${positive ? "market-positive" : "market-negative"}`}>
            {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {formatChange(change)}
          </span>
        ) : <span className="text-[12px] text-[var(--text-muted)]">—</span>}
      </TableMotionCell>
      <TableMotionCell className="whitespace-nowrap text-right text-[12px] tabular-nums text-[var(--text-secondary)]">
        {formatCompactCurrency(coin.total_volume, coin.currency)}
      </TableMotionCell>
      <TableMotionCell className="whitespace-nowrap text-right text-[12px] tabular-nums text-[var(--text-secondary)]">
        {formatCompactCurrency(coin.market_cap, coin.currency)}
      </TableMotionCell>
      <TableMotionCell className="text-right">
        <button
          type="button"
          onClick={() => onRemove(coin)}
          className="saved-remove-button crypto-hover-flow inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md transition-colors"
          aria-label={`Remove ${coin.name} from saved coins`}
          title={`Remove ${coin.name}`}
        >
          <AnimatedTrashIcon />
        </button>
      </TableMotionCell>
    </motion.tr>
  );
}

function SavedAssetCard({ coin, onRemove }) {
  const change = Number(coin.price_change_percentage_24h);
  const hasChange = Number.isFinite(change);
  const positive = hasChange && change >= 0;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 7 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -7 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="saved-mobile-card min-w-0 rounded-lg border p-4"
    >
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={coin.image}
            alt=""
            loading="lazy"
            className="saved-asset-image h-10 w-10 shrink-0 rounded-full object-contain p-1.5"
          />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">{coin.name}</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">{coin.symbol}</span>
              <span className="saved-rank-pill">#{coin.market_cap_rank ?? "—"}</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onRemove(coin)}
          className="saved-remove-button crypto-hover-flow inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md transition-colors"
          aria-label={`Remove ${coin.name} from saved coins`}
          title={`Remove ${coin.name}`}
        >
          <AnimatedTrashIcon />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div className="min-w-0">
          <p className="mb-1 text-[10px] text-[var(--text-muted)]">Current price</p>
          <p className="truncate text-[18px] font-medium tracking-[-0.025em] tabular-nums text-[var(--text-primary)]">
            {formatPrice(coin.current_price, coin.currency)}
          </p>
        </div>
        {hasChange ? (
          <span className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-medium tabular-nums ${positive ? "market-positive" : "market-negative"}`}>
            {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {formatChange(change)}
          </span>
        ) : <span className="text-[11px] text-[var(--text-muted)]">Change unavailable</span>}
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
        <div className="min-w-0">
          <dt className="mb-1 text-[10px] text-[var(--text-muted)]">Volume · 24h</dt>
          <dd className="truncate text-[12px] font-medium tabular-nums text-[var(--text-primary)]">
            {formatCompactCurrency(coin.total_volume, coin.currency)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="mb-1 text-[10px] text-[var(--text-muted)]">Market cap</dt>
          <dd className="truncate text-[12px] font-medium tabular-nums text-[var(--text-primary)]">
            {formatCompactCurrency(coin.market_cap, coin.currency)}
          </dd>
        </div>
      </dl>
    </motion.article>
  );
}

const SavedCoins = () => {
  const dispatch = useDispatch();
  const savedCoins = useSelector((state) => state.savedCoins);
  const { currency } = useSelector((state) => state.filters);
  const [showFeedback, setShowFeedback] = useState(null);
  const [sortBy, setSortBy] = useState("saved_order");

  const savedIds = useMemo(
    () => savedCoins.map((coin) => coin.id).filter(Boolean),
    [savedCoins]
  );
  const idsQuery = savedIds.slice(0, 250).join(",");

  const {
    currentData: currentMarketCoins = [],
    isFetching,
    isError,
    refetch,
  } = useGetAllCoinsQuery(
    {
      currency,
      order: "market_cap_desc",
      perPage: Math.max(1, Math.min(savedIds.length, 250)),
      page: 1,
      ids: idsQuery,
    },
    { skip: savedIds.length === 0 }
  );

  const marketCoinsById = useMemo(
    () => new Map(currentMarketCoins.map((coin) => [coin.id, coin])),
    [currentMarketCoins]
  );

  const displayCoins = useMemo(
    () => savedCoins.map((savedCoin) => {
      const marketCoin = marketCoinsById.get(savedCoin.id);
      return {
        ...savedCoin,
        ...(marketCoin ?? {}),
        // Never label a saved snapshot with a currency it was not fetched in.
        current_price: marketCoin?.current_price ?? null,
        total_volume: marketCoin?.total_volume ?? null,
        market_cap: marketCoin?.market_cap ?? null,
        price_change_percentage_24h: marketCoin?.price_change_percentage_24h ?? null,
        market_cap_rank: marketCoin?.market_cap_rank ?? savedCoin.market_cap_rank,
        currency,
      };
    }),
    [savedCoins, marketCoinsById, currency]
  );

  const sortedCoins = useMemo(() => {
    const sorted = [...displayCoins];

    const sortNumeric = (field, direction) => {
      sorted.sort((a, b) => {
        const aValue = Number(a[field]);
        const bValue = Number(b[field]);
        const aValid = a[field] !== null && a[field] !== undefined && a[field] !== "" && Number.isFinite(aValue);
        const bValid = b[field] !== null && b[field] !== undefined && b[field] !== "" && Number.isFinite(bValue);

        if (!aValid) return bValid ? 1 : 0;
        if (!bValid) return -1;
        return (aValue - bValue) * direction;
      });
    };

    switch (sortBy) {
      case "market_cap_desc": sortNumeric("market_cap", -1); break;
      case "market_cap_asc": sortNumeric("market_cap", 1); break;
      case "price_desc": sortNumeric("current_price", -1); break;
      case "price_asc": sortNumeric("current_price", 1); break;
      case "volume_desc": sortNumeric("total_volume", -1); break;
      case "volume_asc": sortNumeric("total_volume", 1); break;
      case "change_desc": sortNumeric("price_change_percentage_24h", -1); break;
      case "change_asc": sortNumeric("price_change_percentage_24h", 1); break;
      case "rank_asc": sortNumeric("market_cap_rank", 1); break;
      case "name_asc":
        sorted.sort((a, b) => String(a.name ?? "").localeCompare(String(b.name ?? "")));
        break;
      case "saved_order":
      default:
        break;
    }

    return sorted;
  }, [displayCoins, sortBy]);

  const handleRemoveSavedCoin = (coin) => {
    dispatch(toggleSavedCoin(coin));
    setShowFeedback(coin.id);
  };

  useEffect(() => {
    if (!showFeedback) return undefined;
    const timeout = window.setTimeout(() => setShowFeedback(null), 1100);
    return () => window.clearTimeout(timeout);
  }, [showFeedback]);

  const quotePending = savedIds.length > 0 && isFetching && currentMarketCoins.length === 0;

  return (
    <section className="saved-page min-w-0">
      <Toast
        showFeedback={showFeedback}
        isSaved={(coinId) => savedCoins.some((coin) => coin.id === coinId)}
      />

      <motion.header
        initial={{ opacity: 0, y: 7 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, ease: "easeOut" }}
        className="page-intro-layout page-controls-layer mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="min-w-0 page-intro-copy">
          <div className="mb-2 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--accent)]">
            <AnimatedSectionIcon Icon={BookmarkIcon} size={14} />
            Your market watchlist
          </div>
          <h1 className="page-intro-title">
            Saved coins
          </h1>
        </div>

        <div className="page-control-surface saved-toolbar grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(160px,0.85fr)_minmax(190px,1.1fr)_auto] lg:items-end">
          <CustomSelect
            label="Display currency"
            value={currency}
            options={currencyOptions}
            onChange={(value) => dispatch(setCurrency(value))}
          />
          <CustomSelect
            label="Sort watchlist"
            value={sortBy}
            options={sortOptions}
            onChange={setSortBy}
          />
          {savedIds.length > 0 && (
            <RefreshButton
              onClick={refetch}
              isLoading={isFetching}
              className="saved-refresh w-full sm:col-span-2 lg:col-span-1 lg:w-auto"
            />
          )}
        </div>
      </motion.header>

      <div className="page-section-heading mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <AnimatedSectionIcon Icon={ChartNoAxesCombinedIcon} size={15} className="text-[var(--text-muted)]" />
          <h2 className="text-[13px] font-medium text-[var(--text-primary)]">Your watchlist</h2>
          <span className="saved-count-pill">{savedIds.length} {savedIds.length === 1 ? "asset" : "assets"}</span>
        </div>
        {savedIds.length > 0 && (
          <span className="text-[11px] text-[var(--text-muted)]">
            Live market quotes · {currency.toUpperCase()} · {sortOptions.find((option) => option.value === sortBy)?.label ?? "Recently saved"}
          </span>
        )}
      </div>

      {savedIds.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="saved-empty-state rounded-lg border px-5 py-12 text-center sm:py-16"
        >
          <div className="saved-empty-icon mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg">
            <AnimatedSectionIcon Icon={BookmarkIcon} size={21} />
          </div>
          <h2 className="text-[15px] font-medium text-[var(--text-primary)]">Your watchlist is empty</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-[12px] leading-relaxed text-[var(--text-secondary)]">
            Save cryptocurrencies from Top Coins or Trending to keep their market data within reach.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <Link to="/" className="saved-empty-link inline-flex min-h-10 items-center gap-2 rounded-md px-3.5 text-[12px] font-medium">
              <Search size={14} /> Explore top coins
            </Link>
            <Link to="/trending" className="saved-empty-secondary inline-flex min-h-10 items-center rounded-md px-3.5 text-[12px] font-medium">
              View trending
            </Link>
          </div>
        </motion.div>
      ) : (
        <>
          {isError && (
            <div className="saved-data-notice mb-3 rounded-md border px-3.5 py-3 text-[12px] text-[var(--text-secondary)]" role="status">
              Live market quotes could not be refreshed. Your saved assets are still available; try refreshing again.
            </div>
          )}

          {quotePending && (
            <div className="saved-loading-notice mb-3 flex items-center gap-2 rounded-md border px-3.5 py-3 text-[12px] text-[var(--text-secondary)]" role="status">
              <span className="saved-loading-dot" aria-hidden="true" />
              Updating saved market quotes in {currency.toUpperCase()}…
            </div>
          )}

          <div className="saved-table-shell hidden overflow-hidden rounded-lg border md:block">
            <div data-lenis-prevent className="saved-table-scroll themed-scrollbar overflow-x-auto">
              <table className="saved-table w-full min-w-[860px] border-collapse text-left">
                <thead>
                  <tr>
                    <th className="w-[72px]">Rank</th>
                    <th className="min-w-[190px]">Asset</th>
                    <th className="text-right">Price</th>
                    <th className="text-right">24h</th>
                    <th className="text-right">Volume · 24h</th>
                    <th className="text-right">Market cap</th>
                    <th className="w-[62px] text-right"><span className="sr-only">Remove</span></th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence initial={false}>
                    {sortedCoins.map((coin) => (
                      <SavedAssetRow key={coin.id} coin={coin} onRemove={handleRemoveSavedCoin} />
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3 md:hidden">
            <AnimatePresence initial={false}>
              {sortedCoins.map((coin) => (
                <SavedAssetCard key={coin.id} coin={coin} onRemove={handleRemoveSavedCoin} />
              ))}
            </AnimatePresence>
          </div>
        </>
      )}

      <div className="mt-4 flex items-start justify-between gap-3">
        <p className="max-w-2xl text-[10px] leading-relaxed text-[var(--text-muted)]">
          Market prices are indicative and may change. Quotes are refreshed using the selected display currency.
        </p>
      </div>
    </section>
  );
};

export default SavedCoins;
