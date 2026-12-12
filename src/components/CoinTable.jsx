import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "motion/react";
import { ArrowDownRight, ArrowUpRight, Bookmark, Coins, Database, RefreshCw } from "lucide-react";
import { useGetAllCoinsQuery } from "../services/api";
import { setCurrency, setSortBy, setPage, setPerPage, setSelectedCoinId } from "../features/filterSlice";
import { toggleSavedCoin } from "../features/savedCoinsSlice";
import Toast from "./Toast";
import Loader from "./Loader";
import SearchBar from "./Searchbar";
import CustomSelect from "./CustomSelect";

const currencyOptions = [
  { value: "inr", label: "INR · Indian Rupee" },
  { value: "usd", label: "USD · US Dollar" },
  { value: "eur", label: "EUR · Euro" },
  { value: "gbp", label: "GBP · British Pound" },
];
const pageOptions = [10, 20, 50, 100].map((value) => ({ value: String(value), label: `Show ${value}` }));
const sortOptions = [
  { value: "Market_Cap_desc", label: "Market cap · Highest" },
  { value: "Market_Cap_asc", label: "Market cap · Lowest" },
  { value: "Volume_desc", label: "Volume · Highest" },
  { value: "Volume_asc", label: "Volume · Lowest" },
];

const formatCurrency = (value, currency, maximumFractionDigits = 2) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "—";
  try {
    return new Intl.NumberFormat(currency === "inr" ? "en-IN" : "en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      notation: "standard",
      maximumFractionDigits,
      minimumFractionDigits: 2,
    }).format(value);
  } catch {
    return String(value);
  }
};

const CoinTable = () => {
  const dispatch = useDispatch();
  const [showFeedback, setShowFeedback] = useState(null);
  const { currency, sortBy, page, perPage, selectedCoinId } = useSelector((state) => state.filters);
  const savedCoins = useSelector((state) => state.savedCoins);
  const { data: allCoins = [], isFetching: allFetching, isError, refetch } = useGetAllCoinsQuery({
    currency, order: sortBy, page, perPage, ids: selectedCoinId
  });
  const coins = allCoins;
  const savedIds = new Set(savedCoins.map((coin) => coin.id));
  const isSaved = (coinId) => savedIds.has(coinId);

  const handlePageChange = (nextPage) => {
    dispatch(setPage(nextPage));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleBookmark = (event, coin) => {
    event.stopPropagation();
    dispatch(toggleSavedCoin(coin));
    setShowFeedback(coin.id);
    window.setTimeout(() => setShowFeedback(null), 1100);
  };
  const openCoin = (coin) => dispatch(setSelectedCoinId(coin.id));

  return (
    <>
      {allFetching && <Loader />}
      <section className="market-page min-w-0">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: "easeOut" }}
          className="market-heading mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="min-w-0">
            <div className="mb-2 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--accent)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              Market overview
            </div>
            <h1 className="text-[25px] font-medium leading-tight tracking-[-0.045em] text-[var(--text-primary)] sm:text-[30px]">
              Cryptocurrency markets
            </h1>
            <p className="mt-1.5 text-[13px] text-[var(--text-secondary)]">
              Track prices, compare market activity and follow digital assets.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 text-[11px] text-[var(--text-muted)]">
            <Database size={14} className="text-[var(--accent)]" />
            <span>Market data by CoinGecko</span>
          </div>
        </motion.div>

        <section className="market-toolbar mb-5 rounded-lg border p-3.5 sm:p-4" aria-label="Market filters">
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(250px,1.6fr)_minmax(170px,1fr)_minmax(140px,.8fr)_minmax(210px,1.2fr)] xl:items-end">
            <div className="order-1 min-w-0 xl:col-span-1">
              <SearchBar onCoinSelect={openCoin} />
            </div>
            <div className="order-2 min-w-0">
              <CustomSelect
                label="Currency"
                value={currency}
                options={currencyOptions}
                onChange={(value) => { dispatch(setCurrency(value)); dispatch(setPage(1)); }}
              />
            </div>
            <div className="order-3 min-w-0">
              <CustomSelect
                label="Rows per page"
                value={String(perPage)}
                options={pageOptions}
                onChange={(value) => { dispatch(setPerPage(Number(value))); dispatch(setPage(1)); }}
              />
            </div>
            <div className="order-4 min-w-0 sm:col-span-2 xl:col-span-1">
              <CustomSelect
                label="Sort market by"
                value={sortBy}
                options={sortOptions}
                onChange={(value) => { dispatch(setSortBy(value)); dispatch(setPage(1)); }}
              />
            </div>
          </div>
        </section>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-0.5">
          <div className="flex min-w-0 items-center gap-2">
            <Coins size={15} className="shrink-0 text-[var(--text-muted)]" />
            <h2 className="text-[13px] font-medium text-[var(--text-primary)]">Top cryptocurrencies</h2>
            <span className="rounded-[4px] border border-[var(--border-subtle)] px-1.5 py-0.5 text-[10px] tabular-nums text-[var(--text-muted)]">
              {coins.length} assets
            </span>
          </div>
          <button type="button" onClick={() => refetch()} disabled={allFetching}
            className="market-refresh inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-50">
            <RefreshCw size={13} className={allFetching ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="market-table-shell overflow-hidden rounded-lg border">
          <div className="market-table-scroll overflow-x-auto">
            <table className="market-table w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr>
                  <th className="w-[68px]">#</th>
                  <th className="min-w-[190px]">Asset</th>
                  <th className="text-right">Price</th>
                  <th className="text-right">Volume (24h)</th>
                  <th className="text-right">Market cap</th>
                  <th className="text-right">24h</th>
                  <th className="w-[58px] text-center"><span className="sr-only">Watchlist</span><Bookmark size={14} className="mx-auto" /></th>
                </tr>
              </thead>
              <tbody>
                {isError ? (
                  <tr><td colSpan="7" className="px-5 py-14 text-center">
                    <p className="text-[13px] font-medium text-[var(--text-primary)]">Market data could not be loaded</p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">Check your connection and try again.</p>
                    <button type="button" onClick={() => refetch()} className="market-action-button mt-4 rounded-md px-3 py-2 text-xs font-medium">Try again</button>
                  </td></tr>
                ) : coins.length ? coins.map((coin) => {
                  const positive = Number(coin.price_change_percentage_24h) >= 0;
                  const change = coin.price_change_percentage_24h;
                  return (
                    <tr key={coin.id} onClick={() => openCoin(coin)} onKeyDown={(event) => { if (event.key === "Enter") openCoin(coin); }}
                      tabIndex={0} aria-label={`View ${coin.name} details`} className="market-table-row cursor-pointer">
                      <td className="rank-cell tabular-nums">#{coin.market_cap_rank ?? "—"}</td>
                      <td>
                        <div className="flex min-w-0 items-center gap-3">
                          <img src={coin.image} alt="" loading="lazy" className="h-8 w-8 shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-raised)] object-contain p-1" />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">{coin.name}</p>
                            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">{coin.symbol}</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-right tabular-nums whitespace-nowrap font-medium text-[var(--text-primary)]">{formatCurrency(coin.current_price, currency, 6)}</td>
                      <td className="text-right tabular-nums whitespace-nowrap text-[12px] text-[var(--text-secondary)]">{formatCurrency(coin.total_volume, currency, 0)}</td>
                      <td className="text-right tabular-nums whitespace-nowrap text-[12px] text-[var(--text-secondary)]">{formatCurrency(coin.market_cap, currency, 0)}</td>
                      <td className="text-right">
                        <span className={`inline-flex items-center justify-end gap-1 whitespace-nowrap text-[12px] font-medium tabular-nums ${positive ? "market-positive" : "market-negative"}`}>
                          {positive ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>}
                          {change == null ? "—" : `${Math.abs(Number(change)).toFixed(2)}%`}
                        </span>
                      </td>
                      <td className="text-center">
                        <button type="button" onClick={(event) => handleBookmark(event, coin)} aria-label={isSaved(coin.id) ? `Remove ${coin.name} from saved coins` : `Save ${coin.name}`} aria-pressed={isSaved(coin.id)}
                          className={`market-bookmark inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors ${isSaved(coin.id) ? "is-saved" : ""}`}>
                          <Bookmark size={16} strokeWidth={1.8} fill={isSaved(coin.id) ? "currentColor" : "none"} />
                        </button>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr><td colSpan="7" className="px-5 py-14 text-center">
                    <p className="text-[13px] font-medium text-[var(--text-primary)]">No coins found</p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">Try changing your search or market filters.</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="market-table-footer flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-[var(--text-muted)]">Market prices are indicative and may change.</p>
            {!selectedCoinId && (
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <span className="mr-1 text-[11px] tabular-nums text-[var(--text-muted)]">Page {page}</span>
                <button type="button" onClick={() => handlePageChange(page - 1)} disabled={page === 1}
                  className="market-page-button rounded-md px-3 py-2 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-35">Previous</button>
                <button type="button" onClick={() => handlePageChange(page + 1)} disabled={coins.length < perPage}
                  className="market-page-button rounded-md px-3 py-2 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-35">Next</button>
              </div>
            )}
          </div>
        </div>
      </section>
      <Toast showFeedback={showFeedback} isSaved={isSaved} />
    </>
  );
};

export default CoinTable;
