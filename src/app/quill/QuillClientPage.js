"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import CoverImage from "@/components/ui/CoverImage";
import { resolveCoverSrc } from "@/lib/cover-src";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useGetWritingsQuery } from "@/services/api";
import PersonSchema from "@/components/schema/PersonSchema";
import { getSafeUrl } from "@/utils/slugGenerator";
import {
  WRITING_CATEGORIES,
  writingCategoryLabel,
} from "@/lib/writing-categories";
import PoemPreview from "./PoemPreview";
import { toPlainText } from '@/lib/public/plain-text';

const SORT_OPTIONS = [
  { value: "date", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "rating", label: "Highest rated" },
  { value: "title", label: "Title A–Z" },
];

const SEARCH_DEBOUNCE_MS = 400;

const sameArgs = (a, b) =>
  a.page === b.page &&
  a.category === b.category &&
  a.search === b.search &&
  a.sortBy === b.sortBy &&
  a.startDate === b.startDate &&
  a.endDate === b.endDate;

const toQueryString = ({
  page,
  category,
  search,
  sortBy,
  startDate,
  endDate,
}) => {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (search) params.set("search", search);
  if (sortBy && sortBy !== "date") params.set("sortBy", sortBy);
  if (startDate) params.set("startDate", startDate);
  if (endDate) params.set("endDate", endDate);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
};

const formatDate = (dateInput) => {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const yearOf = (dateInput) => {
  const date = new Date(dateInput);
  return Number.isNaN(date.getTime()) ? null : date.getFullYear();
};

const DateField = ({ id, label, value, onChange, min, max }) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="text-xs text-muted mb-1">
      {label}
    </label>
    <div className="relative">
      <input
        id={id}
        type="date"
        value={value}
        min={min || undefined}
        max={max || undefined}
        onChange={(e) => onChange(e.target.value)}
        className="modern-input w-full px-3 py-2 pr-8 text-sm"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-secondary"
          aria-label={`Clear ${label.toLowerCase()}`}
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  </div>
);

const pageList = (current, total) => {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const out = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev && p - prev === 2) out.push(prev + 1);
    else if (prev && p - prev > 2) out.push(`gap-${p}`);
    out.push(p);
    prev = p;
  }
  return out;
};

const QuillClientPage = ({
  initialWritings = [],
  initialPagination = null,
  initialFilters = null,
}) => {
  const [serverArgs] = useState(() => ({
    page: initialPagination?.current || 1,
    category: initialFilters?.category || "",
    search: initialFilters?.search || "",
    sortBy: initialFilters?.sortBy || "date",
    startDate: initialFilters?.startDate || "",
    endDate: initialFilters?.endDate || "",
  }));
  // Only trust the server list if the server actually produced one (a DB hiccup leaves it empty).
  const hasServerList =
    initialWritings.length > 0 || (initialPagination?.total ?? 0) > 0;

  const [page, setPage] = useState(serverArgs.page);
  const [category, setCategory] = useState(serverArgs.category);
  const [searchInput, setSearchInput] = useState(serverArgs.search);
  const [search, setSearch] = useState(serverArgs.search);
  const [sortBy, setSortBy] = useState(serverArgs.sortBy);
  const [startDate, setStartDate] = useState(serverArgs.startDate);
  const [endDate, setEndDate] = useState(serverArgs.endDate);
  const advancedActive = Boolean(startDate || endDate || sortBy !== "date");
  const [showFilters, setShowFilters] = useState(advancedActive);
  const listTopRef = useRef(null);

  const args = useMemo(
    () => ({ page, category, search, sortBy, startDate, endDate }),
    [page, category, search, sortBy, startDate, endDate],
  );
  const isServerArgs = hasServerList && sameArgs(args, serverArgs);

  // `currentData` belongs to the current arguments only; `data` is the last successful result for
  // any arguments and is used just to keep the previous grid visible (dimmed) while a filter loads.
  const { data, currentData, error, isFetching, refetch } = useGetWritingsQuery(
    args,
    { skip: isServerArgs },
  );

  const result = isServerArgs
    ? { writings: initialWritings, pagination: initialPagination }
    : currentData || null;
  const shown =
    result ||
    (data ? { writings: data.writings, pagination: data.pagination } : null);
  const writings = shown?.writings || [];
  const totalPages = Math.max(1, shown?.pagination?.pages || 1);
  const total = result?.pagination?.total ?? null;
  const isStale = !isServerArgs && isFetching;

  // The API clamps an out-of-range page; follow it, but only from a response to these exact arguments.
  useEffect(() => {
    const serverPage = currentData?.pagination?.current;
    if (serverPage && serverPage !== page) setPage(serverPage);
  }, [currentData, page]);

  // Debounce typing into the committed search term.
  useEffect(() => {
    const term = searchInput.trim();
    if (term === search) return undefined;
    const t = setTimeout(() => {
      setSearch(term);
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [searchInput, search]);

  // The URL is the only persisted state: shareable, survives reload, and the reader's Back link uses it.
  const queryString = toQueryString(args);
  useEffect(() => {
    const next = `${window.location.pathname}${queryString}`;
    if (next !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(window.history.state, "", next);
    }
    try {
      sessionStorage.setItem("quillReturn", queryString);
    } catch {
      /* private mode */
    }
  }, [queryString]);

  const goToPage = useCallback((p) => {
    setPage(p);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const onSearchSubmit = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  const clearAll = () => {
    setCategory("");
    setSearchInput("");
    setSearch("");
    setSortBy("date");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const anyFilter = Boolean(
    category || search || startDate || endDate || sortBy !== "date",
  );
  const activeAdvancedCount =
    (startDate ? 1 : 0) + (endDate ? 1 : 0) + (sortBy !== "date" ? 1 : 0);
  const loadingFirst = !shown && !error;

  return (
    <main className="min-h-screen tamil-quill">
      <PersonSchema includeFullBio={true} />

      {/* Hero */}
      <div className="w-full py-8 sm:py-12 lg:py-16 px-4 mb-4 sm:mb-6 lg:mb-8">
        <div className="max-w-6xl mx-auto text-center">
          <p className="font-work-sans text-sm sm:text-base uppercase tracking-widest text-secondary-600 mb-3">Quill · Writings by Ajithkumar R</p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-custom-56 font-dm-sans font-semibold text-foreground mb-3 sm:mb-4 lg:mb-6 px-2 sm:px-4">
            Tamil <span className="text-primary-500">Poems</span>, Stories &amp;{" "}
            <span className="text-primary-500">Essays</span>
          </h1>
          <p className="w-full max-w-[874px] mx-auto px-4 sm:px-6 lg:px-8 text-center font-work-sans text-base sm:text-lg lg:text-[22px] leading-relaxed font-normal text-secondary-600">
            Original Tamil poetry, short stories, essays and lyrics by Ajithkumar R, author of five
            published poetry books. A canvas for my boundless expressions, where emotions take shape and
            individuality finds its voice.
          </p>
        </div>
      </div>

      <div className="w-full border-b border-dashed border-[#949494] opacity-50" />

      <section
        className="max-w-7xl mx-auto px-4 py-8"
        aria-labelledby="writings-heading"
      >
        <h2
          id="writings-heading"
          ref={listTopRef}
          className="scroll-mt-24 text-2xl font-semibold text-center font-work-sans text-foreground mb-8"
        >
          Uncover My Writings
        </h2>

        {/* Main filter row */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 mb-4">
          <div className="w-full md:w-auto flex flex-wrap gap-2 items-center">
            <label htmlFor="quill-category" className="sr-only">
              Category
            </label>
            <select
              id="quill-category"
              className="modern-input flex-1 md:flex-none md:w-auto px-4 py-2 rounded-xl min-h-11"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Writings</option>
              {WRITING_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
              aria-controls="quill-advanced-filters"
              className="modern-btn-secondary px-4 py-2 rounded-xl flex items-center gap-2 min-h-11"
            >
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span>Filters</span>
              {activeAdvancedCount > 0 && (
                <span className="ml-1 min-w-5 px-1.5 py-0.5 bg-primary-600 text-white text-xs rounded-full tabular-nums">
                  <span className="sr-only">active: </span>
                  {activeAdvancedCount}
                </span>
              )}
            </button>
          </div>

          <form
            onSubmit={onSearchSubmit}
            className="relative w-full md:w-auto"
            role="search"
          >
            <label htmlFor="quill-search" className="sr-only">
              Search writings
            </label>
            <Search
              className="w-4 h-4 absolute z-10 left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="quill-search"
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              placeholder="Search titles and text…"
              className="modern-input w-full md:w-72 !pl-10 !pr-9 !py-2 rounded-xl min-h-11 [&::-webkit-search-cancel-button]:appearance-none"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setPage(1);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-primary rounded"
                aria-label="Clear search"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </form>
        </div>

        {/* Advanced filters */}
        {showFilters && (
          <div
            id="quill-advanced-filters"
            className="mb-4 p-4 modern-card rounded-xl"
          >
            <div className="flex flex-col md:flex-row gap-4 md:items-end justify-between">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <DateField
                  id="quill-from"
                  label="Published from"
                  value={startDate}
                  max={endDate}
                  onChange={(v) => {
                    setStartDate(v);
                    setPage(1);
                  }}
                />
                <DateField
                  id="quill-to"
                  label="Published to"
                  value={endDate}
                  min={startDate}
                  onChange={(v) => {
                    setEndDate(v);
                    setPage(1);
                  }}
                />
                <div className="flex flex-col">
                  <label
                    htmlFor="quill-sort"
                    className="text-xs text-muted mb-1"
                  >
                    Sort by
                  </label>
                  <select
                    id="quill-sort"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setPage(1);
                    }}
                    className="modern-input px-3 py-2 text-sm"
                  >
                    {SORT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Result summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6 min-h-8 text-sm text-secondary-600">
          <p aria-live="polite">
            {isStale || loadingFirst
              ? "Loading…"
              : total != null
                ? `${total.toLocaleString("en-US")} ${total === 1 ? "writing" : "writings"}${category ? ` in ${writingCategoryLabel(category)}` : ""}${search ? ` matching “${search}”` : ""}`
                : ""}
          </p>
          {anyFilter && (
            <button
              type="button"
              onClick={clearAll}
              className="underline underline-offset-4 hover:text-primary-600"
            >
              Clear all filters
            </button>
          )}
        </div>

        {loadingFirst ? (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            aria-hidden="true"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="clean-container rounded-lg overflow-hidden"
              >
                <div className="aspect-video bg-secondary-200/60 dark:bg-secondary-800/60 animate-pulse" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-20 rounded bg-secondary-200/60 dark:bg-secondary-800/60 animate-pulse" />
                  <div className="h-5 w-3/4 rounded bg-secondary-200/60 dark:bg-secondary-800/60 animate-pulse" />
                  <div className="h-4 w-full rounded bg-secondary-200/60 dark:bg-secondary-800/60 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : error && !result ? (
          <div className="text-center py-12 space-y-4" role="alert">
            <p className="text-lg text-foreground">
              Couldn’t load writings right now.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm"
            >
              Try again
            </button>
          </div>
        ) : writings.length === 0 && !isStale ? (
          <div className="text-center py-12 text-foreground space-y-4">
            <p className="text-lg">No writings match these filters.</p>
            <button
              type="button"
              onClick={clearAll}
              className="px-4 py-2 bg-secondary-200 dark:bg-secondary-800 text-foreground rounded-lg hover:opacity-80 transition-opacity text-sm"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-foreground transition-opacity duration-200 ${isStale ? "opacity-50 pointer-events-none" : ""}`}
            aria-busy={isStale}
          >
            {writings.map((writing, idx) => {
              const when = writing.publishedAt || writing.createdAt;
              const year = when ? yearOf(when) : null;
              return (
                <Link
                  href={getSafeUrl(writing, "quill")}
                  key={writing._id}
                  className="block w-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                >
                  <article className="clean-container h-full rounded-lg overflow-hidden group transition-all duration-300 hover:shadow-[var(--card-hover-shadow)] hover:translate-y-[var(--card-hover-transform)]">
                    <CoverImage
                      src={resolveCoverSrc(writing.images, ["small", "medium"])}
                      title={writing.title}
                      category={writing.category}
                      priority={idx < 3}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      imgClassName="object-cover transition-transform duration-300 group-hover:scale-105"
                    >
                      {year && (
                        <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-sm px-3 py-1 rounded-full">
                          <span className="text-sm font-work-sans text-foreground tabular-nums">
                            {year}
                          </span>
                        </div>
                      )}
                    </CoverImage>

                    <div className="p-6 space-y-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-1 text-xs font-medium text-primary-600 bg-primary-100 rounded-full">
                            {writingCategoryLabel(writing.category)}
                          </span>
                          {writing.averageRating > 0 && (
                            <span
                              className="flex items-center gap-1 text-yellow-500"
                              aria-label={`Rated ${writing.averageRating.toFixed(1)} of 5`}
                            >
                              <span aria-hidden="true" className="text-xs">
                                {"★".repeat(Math.round(writing.averageRating))}
                                {"☆".repeat(
                                  5 - Math.round(writing.averageRating),
                                )}
                              </span>
                              <span className="text-xs text-secondary-500 ml-1">
                                ({writing.totalRatings || 0})
                              </span>
                            </span>
                          )}
                        </div>
                        <h3 className="font-work-sans text-lg font-medium text-foreground group-hover:text-primary-500 transition-colors break-words">
                          {writing.title}
                        </h3>
                      </div>

                      {writing.preview?.lines?.length ? (
                        <PoemPreview preview={writing.preview} />
                      ) : writing.excerpt || writing.body ? (
                        <p className="text-secondary-600 text-sm line-clamp-3 break-words">
                          {toPlainText(writing.excerpt || writing.body)}
                        </p>
                      ) : null}

                      {when && (
                        <time
                          dateTime={new Date(when).toISOString()}
                          className="block mt-4 text-sm text-secondary-500 font-work-sans"
                        >
                          {formatDate(when)}
                        </time>
                      )}
                    </div>
                  </article>
                </Link>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {writings.length > 0 && totalPages > 1 && (
          <nav
            className="flex justify-center items-center mt-8 md:mt-12"
            aria-label="Pagination"
          >
            <div className="flex items-center gap-1 sm:gap-2 px-2 py-1 rounded-lg bg-background">
              <button
                type="button"
                onClick={() => goToPage(Math.max(1, page - 1))}
                disabled={page <= 1}
                className="min-w-9 h-9 rounded-xl border border-primary disabled:opacity-50 disabled:cursor-not-allowed text-primary hover:bg-tertiary transition-colors"
                aria-label="Previous page"
              >
                <span aria-hidden="true">←</span>
              </button>
              {pageList(page, totalPages).map((p) =>
                typeof p === "number" ? (
                  <button
                    type="button"
                    key={p}
                    onClick={() => goToPage(p)}
                    aria-current={p === page ? "page" : undefined}
                    aria-label={`Page ${p}`}
                    className={`min-w-8 sm:min-w-9 h-9 flex items-center justify-center rounded-xl text-sm sm:text-base tabular-nums transition-colors ${
                      p === page
                        ? "bg-accent text-white"
                        : "text-primary hover:bg-tertiary"
                    }`}
                  >
                    {p}
                  </button>
                ) : (
                  <span
                    key={p}
                    className="min-w-6 text-center text-muted"
                    aria-hidden="true"
                  >
                    …
                  </span>
                ),
              )}
              <button
                type="button"
                onClick={() => goToPage(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className="min-w-9 h-9 rounded-xl border border-primary disabled:opacity-50 disabled:cursor-not-allowed text-primary hover:bg-tertiary transition-colors"
                aria-label="Next page"
              >
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </nav>
        )}
      </section>
    </main>
  );
};

export default QuillClientPage;
