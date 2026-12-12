import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  ChartNoAxesCombined,
  CircleAlert,
  Coins,
  Database,
  Layers3,
  RefreshCw,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useDispatch, useSelector } from "react-redux";
import {
  useGetCoinByIdQuery,
  useGetCoinMarketChartQuery,
} from "../services/api";
import { setSelectedCoinId } from "../features/filterSlice";

const timeRanges = [
  { value: "1", label: "24H" },
  { value: "7", label: "7D" },
  { value: "14", label: "14D" },
  { value: "30", label: "30D" },
  { value: "90", label: "90D" },
  { value: "365", label: "1Y" },
];

const chartMetrics = [
  { value: "prices", label: "Price", Icon: Activity },
  { value: "market_caps", label: "Market cap", Icon: ChartNoAxesCombined },
  { value: "total_volumes", label: "Volume", Icon: BarChart3 },
];

const numberValue = (value) => {
  const parsed = Number(value);
  return value !== null && value !== undefined && value !== "" && Number.isFinite(parsed)
    ? parsed
    : null;
};

const formatFiat = (value, currency, options = {}) => {
  const amount = numberValue(value);
  if (amount === null) return "—";

  const code = String(currency || "usd").toUpperCase();
  const fractionDigits = options.maximumFractionDigits
    ?? (amount > 0 && amount < 1 ? 8 : 2);

  try {
    return new Intl.NumberFormat(code === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: code,
      notation: options.compact ? "compact" : "standard",
      compactDisplay: "short",
      minimumFractionDigits: options.minimumFractionDigits ?? 0,
      maximumFractionDigits: fractionDigits,
    }).format(amount);
  } catch {
    return "—";
  }
};

const formatQuantity = (value) => {
  const amount = numberValue(value);
  if (amount === null) return "—";

  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    compactDisplay: "short",
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatPercent = (value) => {
  const amount = numberValue(value);
  if (amount === null) return "—";
  return `${amount > 0 ? "+" : ""}${amount.toFixed(2)}%`;
};

const formatUpdatedAt = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const formatChartLabel = (timestamp, days) => {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";

  if (days === "1") {
    return new Intl.DateTimeFormat("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  if (Number(days) <= 30) {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
    }).format(date);
  }

  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "2-digit",
  }).format(date);
};

function DetailSkeleton() {
  return (
    <div className="asset-modal-skeleton" aria-label="Loading asset details">
      <div className="asset-skeleton-line asset-skeleton-line-wide" />
      <div className="asset-skeleton-line asset-skeleton-line-price" />
      <div className="asset-skeleton-stats">
        {[0, 1, 2, 3].map((item) => (
          <div className="asset-skeleton-stat" key={item}>
            <span />
            <span />
          </div>
        ))}
      </div>
      <div className="asset-skeleton-chart" />
    </div>
  );
}

function MarketStat({ label, value, hint, Icon }) {
  return (
    <div className="asset-modal-stat min-w-0">
      <div className="mb-2 flex items-center gap-2 text-[var(--text-muted)]">
        <Icon size={14} strokeWidth={1.7} />
        <dt className="text-[10px] font-medium uppercase tracking-[0.1em]">{label}</dt>
      </div>
      <dd className="truncate text-[13px] font-medium tabular-nums text-[var(--text-primary)]" title={String(value ?? "")}>
        {value}
      </dd>
      {hint && <p className="mt-1 text-[10px] text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
}

function PerformanceItem({ label, value }) {
  const amount = numberValue(value);
  const positive = amount !== null && amount >= 0;
  const negative = amount !== null && amount < 0;

  return (
    <div className="asset-performance-item min-w-0">
      <dt className="mb-1.5 text-[11px] text-[var(--text-muted)]">{label}</dt>
      <dd className={`flex items-center gap-1.5 text-[13px] font-medium tabular-nums ${positive ? "market-positive" : negative ? "market-negative" : "text-[var(--text-secondary)]"}`}>
        {positive ? <ArrowUpRight size={14} /> : negative ? <ArrowDownRight size={14} /> : null}
        {formatPercent(amount)}
      </dd>
    </div>
  );
}

function ChartTooltip({ active, payload, label, currency, metric }) {
  if (!active || !payload?.length) return null;
  const title = chartMetrics.find((item) => item.value === metric)?.label ?? "Value";

  return (
    <div className="asset-chart-tooltip">
      <p className="mb-1.5 text-[10px] text-[var(--text-muted)]">{label}</p>
      <p className="text-[13px] font-semibold tabular-nums text-[var(--text-primary)]">
        {formatFiat(payload[0]?.value, currency, { maximumFractionDigits: 6 })}
      </p>
      <p className="mt-0.5 text-[9px] uppercase tracking-[0.1em] text-[var(--text-muted)]">{title}</p>
    </div>
  );
}

function ChartEmptyState({ isError, onRetry }) {
  return (
    <div className="asset-chart-empty">
      <div className="asset-chart-empty-icon">
        {isError ? <CircleAlert size={18} /> : <ChartNoAxesCombined size={18} />}
      </div>
      <p className="text-[13px] font-medium text-[var(--text-primary)]">
        {isError ? "Chart data is unavailable" : "No chart history available"}
      </p>
      <p className="mt-1 max-w-xs text-center text-[11px] leading-relaxed text-[var(--text-muted)]">
        {isError
          ? "The market history could not be loaded. Try requesting the data again."
          : "There are no recorded values for this metric and time range."}
      </p>
      {isError && (
        <button type="button" onClick={onRetry} className="asset-modal-retry mt-3">
          <RefreshCw size={13} /> Try again
        </button>
      )}
    </div>
  );
}

const DetailsCryptoModal = () => {
  const dispatch = useDispatch();
  const selectedCoinId = useSelector((state) => state.filters.selectedCoinId);
  const currency = useSelector((state) => state.filters.currency);
  const activeCurrency = String(currency || "usd").toLowerCase();
  const [timePeriod, setTimePeriod] = useState("7");
  const [tempTimePeriod, setTempTimePeriod] = useState("7");
  const [chartType, setChartType] = useState("prices");
  const timeoutRef = useRef(null);
  const closeButtonRef = useRef(null);
  const modalRef = useRef(null);

  const {
    currentData: coinData,
    isLoading: coinLoading,
    isError: coinError,
    refetch: refetchCoin,
  } = useGetCoinByIdQuery(selectedCoinId, { skip: !selectedCoinId });

  const {
    currentData: chartData,
    isLoading: chartLoading,
    isFetching: chartFetching,
    isError: chartError,
    refetch: refetchChart,
  } = useGetCoinMarketChartQuery(
    {
      id: selectedCoinId,
      currency: activeCurrency,
      days: timePeriod,
    },
    { skip: !selectedCoinId }
  );

  const closeModal = useCallback(() => {
    dispatch(setSelectedCoinId(null));
  }, [dispatch]);

  useEffect(() => {
    if (!selectedCoinId) return undefined;

    setTimePeriod("7");
    setTempTimePeriod("7");
    setChartType("prices");

    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [selectedCoinId]);

  useEffect(() => {
    if (!selectedCoinId) return undefined;

    const previouslyFocused = document.activeElement;
    const frame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    });

    return () => {
      window.cancelAnimationFrame(frame);
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [selectedCoinId]);

  const handleTimePeriodChange = (days) => {
    setTempTimePeriod(days);
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      setTimePeriod(days);
      timeoutRef.current = null;
    }, 240);
  };

  const chartPoints = useMemo(() => {
    const values = chartData?.[chartType];
    if (!Array.isArray(values)) return [];

    return values
      .filter((point) => Array.isArray(point) && point.length >= 2)
      .map(([timestamp, value]) => ({
        timestamp,
        label: formatChartLabel(timestamp, timePeriod),
        value: numberValue(value),
      }))
      .filter((point) => point.value !== null);
  }, [chartData, chartType, timePeriod]);

  const handleDialogKeyDown = (event) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      closeModal();
      return;
    }

    if (event.key !== "Tab" || !modalRef.current) return;

    const focusable = modalRef.current.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const items = Array.from(focusable).filter((element) => element.getClientRects().length > 0);
    if (items.length === 0) {
      event.preventDefault();
      modalRef.current.focus();
      return;
    }

    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (typeof document === "undefined") return null;
  const modalRoot = document.getElementById("modal-root");
  if (!modalRoot) return null;

  const lastUpdated = formatUpdatedAt(
    coinData?.market_data?.last_updated ?? coinData?.last_updated
  );

  const marketData = coinData?.market_data;
  const currentPrice = marketData?.current_price?.[activeCurrency];
  const marketCap = marketData?.market_cap?.[activeCurrency];
  const volume = marketData?.total_volume?.[activeCurrency];
  const dailyChange = marketData?.price_change_percentage_24h;
  const hasChart = chartPoints.length > 0;
  const chartMetricLabel = chartMetrics.find((item) => item.value === chartType)?.label ?? "Price";

  const modalContent = (
    <AnimatePresence>
      {selectedCoinId && (
        <motion.div
          key={selectedCoinId}
          data-lenis-prevent
          className="asset-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <motion.section
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="asset-modal-title"
            aria-describedby="asset-modal-description"
            tabIndex={-1}
            className="asset-modal-panel"
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.2, 0.75, 0.25, 1] }}
            onKeyDown={handleDialogKeyDown}
          >
            <header className="asset-modal-header">
              <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                {coinLoading ? (
                  <div className="asset-modal-logo asset-modal-logo-skeleton" />
                ) : coinData?.image?.large ? (
                  <img
                    src={coinData.image.large}
                    alt=""
                    className="asset-modal-logo"
                  />
                ) : (
                  <div className="asset-modal-logo asset-modal-logo-fallback">
                    <Coins size={22} />
                  </div>
                )}

                <div className="min-w-0">
                  {coinLoading ? (
                    <>
                      <div className="asset-skeleton-line asset-skeleton-title" />
                      <div className="asset-skeleton-line asset-skeleton-subtitle" />
                    </>
                  ) : (
                    <>
                      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5">
                        <h2 id="asset-modal-title" className="truncate text-[17px] font-medium tracking-[-0.025em] text-[var(--text-primary)] sm:text-[19px]">
                          {coinData?.name ?? "Asset details"}
                        </h2>
                        {coinData?.symbol && (
                          <span className="asset-modal-symbol">{coinData.symbol.toUpperCase()}</span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className="text-[10px] text-[var(--text-muted)]">Cryptocurrency</span>
                        {coinData?.market_cap_rank && (
                          <span className="asset-modal-rank">Rank #{coinData.market_cap_rank}</span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeModal}
                className="asset-modal-close"
                aria-label="Close asset details"
                title="Close"
              >
                <X size={18} strokeWidth={1.8} />
              </button>
            </header>

            <div
              data-lenis-prevent
              className="asset-modal-scroll themed-scrollbar"
            >
              <p id="asset-modal-description" className="sr-only">
                Detailed market information, performance and historical chart for {coinData?.name ?? "the selected cryptocurrency"}.
              </p>

              {coinLoading ? (
                <DetailSkeleton />
              ) : coinError || !coinData ? (
                <div className="asset-modal-error">
                  <div className="asset-modal-error-icon"><CircleAlert size={21} /></div>
                  <h3 className="text-[15px] font-medium text-[var(--text-primary)]">Asset details couldn't be loaded</h3>
                  <p className="mt-1 max-w-sm text-center text-[12px] text-[var(--text-secondary)]">
                    The market details are temporarily unavailable. Your market page is still available.
                  </p>
                  <button type="button" onClick={refetchCoin} className="asset-modal-retry mt-4">
                    <RefreshCw size={13} /> Try again
                  </button>
                </div>
              ) : (
                <>
                  <section className="asset-modal-price-block">
                    <div className="min-w-0">
                      <p className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
                        Current price <span className="asset-modal-currency">· {activeCurrency.toUpperCase()}</span>
                      </p>
                      <p className="asset-modal-price tabular-nums">
                        {formatFiat(currentPrice, activeCurrency, { minimumFractionDigits: 2, maximumFractionDigits: 8 })}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
                      <span className={`asset-modal-change ${numberValue(dailyChange) === null ? "is-neutral" : numberValue(dailyChange) >= 0 ? "is-positive" : "is-negative"}`}>
                        {numberValue(dailyChange) !== null && (
                          numberValue(dailyChange) >= 0
                            ? <ArrowUpRight size={14} />
                            : <ArrowDownRight size={14} />
                        )}
                        {formatPercent(dailyChange)}
                        <span className="asset-modal-change-period">24h</span>
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">
                        Daily price movement
                      </span>
                    </div>
                  </section>

                  <div className="asset-modal-layout">
                    <div className="asset-modal-details-column">
                      <section className="asset-modal-section" aria-labelledby="asset-market-stats-title">
                        <div className="asset-modal-section-heading">
                          <div>
                            <h3 id="asset-market-stats-title">Market statistics</h3>
                            <p>Key figures for this asset</p>
                          </div>
                          <Database size={15} />
                        </div>

                        <dl className="asset-modal-stats-grid">
                          <MarketStat
                            label="Market cap"
                            value={formatFiat(marketCap, activeCurrency, { compact: true })}
                            hint="Total market value"
                            Icon={Layers3}
                          />
                          <MarketStat
                            label="Volume · 24h"
                            value={formatFiat(volume, activeCurrency, { compact: true })}
                            hint="Trading activity"
                            Icon={BarChart3}
                          />
                          <MarketStat
                            label="Circulating supply"
                            value={formatQuantity(marketData?.circulating_supply)}
                            hint="Currently in circulation"
                            Icon={Coins}
                          />
                          <MarketStat
                            label="Max supply"
                            value={marketData?.max_supply == null ? "Not specified" : formatQuantity(marketData.max_supply)}
                            hint="Maximum token supply"
                            Icon={Database}
                          />
                        </dl>
                      </section>

                      <section className="asset-modal-section" aria-labelledby="asset-performance-title">
                        <div className="asset-modal-section-heading">
                          <div>
                            <h3 id="asset-performance-title">Price performance</h3>
                            <p>Percentage change over time</p>
                          </div>
                          <Activity size={15} />
                        </div>

                        <dl className="asset-modal-performance-grid">
                          <PerformanceItem label="24 hours" value={marketData?.price_change_percentage_24h} />
                          <PerformanceItem label="7 days" value={marketData?.price_change_percentage_7d} />
                          <PerformanceItem label="30 days" value={marketData?.price_change_percentage_30d} />
                          <PerformanceItem label="1 year" value={marketData?.price_change_percentage_1y} />
                        </dl>
                      </section>
                    </div>

                    <section className="asset-modal-chart-panel" aria-labelledby="asset-chart-title">
                      <div className="asset-modal-chart-header">
                        <div>
                          <div className="mb-1 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
                            <ChartNoAxesCombined size={13} />
                            Market history
                          </div>
                          <h3 id="asset-chart-title" className="text-[15px] font-medium text-[var(--text-primary)]">
                            {chartMetricLabel} chart
                          </h3>
                          <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                            Historical values · {activeCurrency.toUpperCase()}
                          </p>
                        </div>
                        <span className="asset-modal-chart-live">
                          <span /> Market data
                        </span>
                      </div>

                      <div className="asset-modal-chart-controls">
                        <div
                          className="asset-modal-range-controls themed-scrollbar"
                          data-lenis-prevent
                          role="group"
                          aria-label="Chart time range"
                        >
                          {timeRanges.map((range) => (
                            <button
                              type="button"
                              key={range.value}
                              onClick={() => handleTimePeriodChange(range.value)}
                              aria-pressed={tempTimePeriod === range.value}
                              className={`asset-modal-range-button ${tempTimePeriod === range.value ? "is-active" : ""}`}
                            >
                              {range.label}
                            </button>
                          ))}
                        </div>

                        <div className="asset-modal-metric-controls" role="group" aria-label="Chart metric">
                          {chartMetrics.map(({ value, label, Icon }) => (
                            <button
                              type="button"
                              key={value}
                              onClick={() => setChartType(value)}
                              aria-pressed={chartType === value}
                              className={`asset-modal-metric-button ${chartType === value ? "is-active" : ""}`}
                              title={label}
                            >
                              <Icon size={14} />
                              <span>{label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="asset-modal-chart-plot">
                        {chartLoading || (chartFetching && !chartData) ? (
                          <div className="asset-chart-loading">
                            <div className="asset-chart-loading-line" />
                            <div className="asset-chart-loading-caption">Updating market history…</div>
                          </div>
                        ) : chartError ? (
                          <ChartEmptyState isError onRetry={refetchChart} />
                        ) : !hasChart ? (
                          <ChartEmptyState isError={false} />
                        ) : (
                          <>
                            {chartFetching && (
                              <div className="asset-chart-fetching" role="status">
                                <span /> Updating
                              </div>
                            )}
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart data={chartPoints} margin={{ top: 10, right: 5, bottom: 0, left: 0 }}>
                                <defs>
                                  <linearGradient id="asset-chart-fill" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.24} />
                                    <stop offset="95%" stopColor="var(--accent)" stopOpacity={0.015} />
                                  </linearGradient>
                                </defs>
                                <CartesianGrid
                                  vertical={false}
                                  stroke="var(--border-subtle)"
                                  strokeDasharray="3 5"
                                />
                                <XAxis
                                  dataKey="label"
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                                  tickMargin={12}
                                  minTickGap={24}
                                  interval="preserveStartEnd"
                                />
                                <YAxis
                                  axisLine={false}
                                  tickLine={false}
                                  width={72}
                                  tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                                  tickFormatter={(value) => formatFiat(value, activeCurrency, {
                                    compact: true,
                                    maximumFractionDigits: 1,
                                  })}
                                  domain={["auto", "auto"]}
                                />
                                <Tooltip
                                  content={<ChartTooltip currency={activeCurrency} metric={chartType} />}
                                  cursor={{ stroke: "var(--border-strong)", strokeDasharray: "3 4" }}
                                />
                                <Area
                                  type="monotone"
                                  dataKey="value"
                                  stroke="var(--accent)"
                                  strokeWidth={2}
                                  fill="url(#asset-chart-fill)"
                                  activeDot={{ r: 4, fill: "var(--accent)", stroke: "var(--surface)", strokeWidth: 2 }}
                                  isAnimationActive
                                  animationDuration={360}
                                />
                              </AreaChart>
                            </ResponsiveContainer>
                          </>
                        )}
                      </div>

                      <div className="asset-modal-chart-footnote">
                        <span>Source: CoinGecko market history</span>
                        {lastUpdated && <span>Updated {lastUpdated}</span>}
                      </div>
                    </section>
                  </div>
                </>
              )}
            </div>

            <footer className="asset-modal-footer">
              <div className="flex min-w-0 items-center gap-2">
                <span className="asset-modal-footer-dot" />
                <span className="truncate text-[10px] text-[var(--text-muted)]">
                  Market data provided by CoinGecko
                </span>
              </div>
              <span className="shrink-0 text-[10px] text-[var(--text-muted)]">
                {coinData?.market_cap_rank ? `Market rank #${coinData.market_cap_rank}` : "Asset overview"}
              </span>
            </footer>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(modalContent, modalRoot);
};

export default DetailsCryptoModal;
