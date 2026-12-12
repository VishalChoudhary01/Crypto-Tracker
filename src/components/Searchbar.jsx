import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useDebounce } from "use-debounce";
import { AnimatePresence, motion } from "motion/react";
import { useIconHover } from "@animateicons/react";
import { ArrowUpRight, LoaderCircle, SearchX, X } from "lucide-react";
import { SearchIcon } from "@animateicons/react/lucide";
import { setSearchQuery, setSelectedCoinId } from "../features/filterSlice";
import { useGetSearchCoinsQuery } from "../services/api";

export default function SearchBar({ onCoinSelect }) {
  const dispatch = useDispatch();
  const listboxId = useId();
  const wrapperRef = useRef(null);
  const optionRefs = useRef([]);
  const inputRef = useRef(null);
  const { ref: searchIconRef, triggerProps: searchIconTriggerProps } = useIconHover({ trigger: "hover" });
  const [localSearch, setLocalSearch] = useState("");
  const [debouncedSearch] = useDebounce(localSearch, 300);
  const [isFocused, setIsFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const { selectedCoinId } = useSelector((state) => state.filters);

  const { data: searchResults = [], isFetching: isSearching, isError } =
    useGetSearchCoinsQuery(debouncedSearch.trim(), { skip: !debouncedSearch.trim() });

  const suggestions = useMemo(() => searchResults.slice(0, 8), [searchResults]);
  const hasQuery = localSearch.trim().length > 0;
  const isDebouncing = localSearch.trim() !== debouncedSearch.trim();
  const showSuggestions = isFocused && hasQuery;

  useEffect(() => {
    dispatch(setSearchQuery(debouncedSearch.trim()));
  }, [debouncedSearch, dispatch]);

  useEffect(() => {
    setActiveIndex(0);
    optionRefs.current = [];
  }, [debouncedSearch]);

  useEffect(() => {
    if (!showSuggestions) return undefined;
    const handlePointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setIsFocused(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [showSuggestions]);

  useEffect(() => {
    optionRefs.current[activeIndex]?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex]);

  const clearSearch = () => {
    setLocalSearch("");
    setActiveIndex(0);
    dispatch(setSelectedCoinId(null));
    dispatch(setSearchQuery(""));
    inputRef.current?.focus();
    searchIconRef.current?.startAnimation();
  };

  const selectCoin = (coin) => {
    setLocalSearch(coin.name);
    setIsFocused(false);
    dispatch(setSelectedCoinId(coin.id));
    onCoinSelect?.(coin);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      setIsFocused(false);
      return;
    }
    if (!showSuggestions || !suggestions.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + suggestions.length) % suggestions.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      selectCoin(suggestions[activeIndex] ?? suggestions[0]);
    }
  };

  return (
    <div ref={wrapperRef} className="relative w-full min-w-0">
      <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]" htmlFor={`${listboxId}-input`}>
        Search market
      </label>
      <div
        className={`search-field crypto-hover-flow relative flex min-h-11 items-center rounded-md border transition-colors ${isFocused ? "search-field-focused" : ""}`}
        onMouseEnter={searchIconTriggerProps.onMouseEnter}
        onMouseLeave={searchIconTriggerProps.onMouseLeave}
      >
        <SearchIcon ref={searchIconRef} size={17} className="pointer-events-none absolute left-3.5 text-[var(--text-muted)]" />
        <input
          ref={inputRef}
          id={`${listboxId}-input`}
          type="search"
          role="combobox"
          autoComplete="off"
          spellCheck="false"
          placeholder="Search by coin name or ticker"
          value={localSearch}
          onChange={(event) => setLocalSearch(event.target.value)}
          onFocus={() => {
            setIsFocused(true);
            searchIconRef.current?.startAnimation();
          }}
          onKeyDown={handleKeyDown}
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
          aria-controls={listboxId}
          aria-activedescendant={showSuggestions && suggestions[activeIndex] ? `${listboxId}-option-${activeIndex}` : undefined}
          aria-busy={isSearching || isDebouncing}
          className="h-11 w-full min-w-0 rounded-md bg-transparent pl-10 pr-10 text-[13px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
        />
        {(hasQuery || selectedCoinId) && (
          <button type="button" onClick={clearSearch} aria-label="Clear search"
            className="absolute right-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]">
            <X size={15} />
          </button>
        )}
      </div>

      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            id={listboxId}
            role="listbox"
            aria-label="Coin search suggestions"
            className="search-suggestions absolute left-0 right-0 top-[calc(100%+8px)] z-[45] overflow-hidden rounded-lg border shadow-2xl"
            initial={{ opacity: 0, y: -5, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3.5 py-2.5">
              <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">Matching assets</span>
              {isSearching || isDebouncing ? (
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <LoaderCircle size={13} className="animate-spin" /> Searching
                </span>
              ) : (
                <span className="text-[11px] text-[var(--text-muted)]">{searchResults.length} {searchResults.length === 1 ? "result" : "results"}</span>
              )}
            </div>

            {isSearching || isDebouncing ? (
              <div className="search-feedback-state is-loading" role="status" aria-live="polite">
                <span className="search-feedback-spinner" aria-hidden="true" />
                <span className="search-feedback-copy">
                  <span className="search-feedback-title">Searching market assets</span>
                  <span className="search-feedback-description">Matching names and tickers…</span>
                </span>
              </div>
            ) : isError ? (
              <div className="search-feedback-state is-error" role="status">
                <span className="search-feedback-icon" aria-hidden="true"><SearchX size={17} /></span>
                <span className="search-feedback-copy">
                  <span className="search-feedback-title">Search is temporarily unavailable</span>
                  <span className="search-feedback-description">Check your connection and try searching again.</span>
                </span>
              </div>
            ) : suggestions.length ? (
              <>
                <div
                  data-lenis-prevent
                  className="themed-scrollbar max-h-[min(360px,55vh)] overflow-y-auto p-1.5"
                >
                  {suggestions.map((coin, index) => (
                    <button
                      id={`${listboxId}-option-${index}`}
                      key={coin.id}
                      ref={(node) => { optionRefs.current[index] = node; }}
                      type="button"
                      role="option"
                      aria-selected={index === activeIndex}
                      onMouseEnter={() => setActiveIndex(index)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => selectCoin(coin)}
                      className={`search-suggestion flex min-h-[58px] w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors ${index === activeIndex ? "search-suggestion-active" : ""}`}
                    >
                      <img src={coin.large || coin.thumb} alt="" className="h-9 w-9 shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-hover)] object-contain p-1" loading="lazy" />
                      <span className="min-w-0 flex-1">
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="truncate text-[13px] font-medium text-[var(--text-primary)]">{coin.name}</span>
                          <span className="shrink-0 text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]">{coin.symbol}</span>
                        </span>
                        <span className="mt-0.5 block text-[11px] text-[var(--text-muted)]">Market rank {coin.market_cap_rank || "not ranked"}</span>
                      </span>
                      <ArrowUpRight size={15} className="shrink-0 text-[var(--text-muted)]" />
                    </button>
                  ))}
                </div>
                {searchResults.length > 8 && (
                  <div className="border-t border-[var(--border-subtle)] px-3.5 py-2 text-[11px] text-[var(--text-muted)]">
                    Showing the first 8 of {searchResults.length} matches
                  </div>
                )}
              </>
            ) : (
              <div className="search-feedback-state" role="status">
                <span className="search-feedback-icon" aria-hidden="true"><SearchX size={17} /></span>
                <span className="search-feedback-copy">
                  <span className="search-feedback-title">No matching assets</span>
                  <span className="search-feedback-description">No results for “{debouncedSearch}”. Try another name or ticker.</span>
                </span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
