"use client";

import { AnimatePresence } from "motion/react";
import { CollectionPanel } from "./motion-shell";
import { SearchField } from "./search-field";
import { useState, useMemo, useCallback, useId } from "react";
import {
  Search,
  Shuffle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  X,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import {
  glossaryTerms,
  glossaryCollections,
  CATEGORIES,
  ALPHABET,
} from "@/data/glossary";
import type { GlossaryTerm } from "@/data/glossary";
import type { GlossaryUITranslation } from "@/data/i18n";

interface GlossaryClientProps {
  initialTerm?: string;
  t: GlossaryUITranslation;
  termOfDay: GlossaryTerm;
  clearLabel: string;
  hideLabel: string;
}

function getRandomTerm(): GlossaryTerm {
  const index = Math.floor(Math.random() * glossaryTerms.length);
  return glossaryTerms[index];
}

function highlightText(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark
        key={i}
        className="rounded-sm px-0.5 bg-bauhaus-ochre/25 text-inherit"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function GlossaryClient({
  initialTerm = "",
  t,
  termOfDay,
  hideLabel,
  clearLabel,
}: GlossaryClientProps) {
  const [query, setQuery] = useState(initialTerm);
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const [activeCategories, setActiveCategories] = useState<string[]>([]);
  const [showTermOfDay, setShowTermOfDay] = useState(!initialTerm);
  const [randomTerm, setRandomTerm] = useState<GlossaryTerm | null>(null);
  const [expandedCollections, setExpandedCollections] = useState<string[]>([]);
  const [sortAlphabetical, setSortAlphabetical] = useState(false);
  const ITEMS_PER_PAGE = 12;
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [showFilters, setShowFilters] = useState(false);
  const searchId = useId();

  const filtersId = useId();
  function filterByLetter(letter: string | null) {
    setActiveLetter(letter);
    setRandomTerm(null);
    setVisibleCount(ITEMS_PER_PAGE);
  }
  const toggleCategory = useCallback((cat: string) => {
    setActiveCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }, []);

  const toggleCollectionExpanded = useCallback((id: string) => {
    setExpandedCollections((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }, []);

  const handleRandomClick = useCallback(() => {
    setRandomTerm(getRandomTerm());
    setQuery("");
    setActiveLetter(null);
    setActiveCategories([]);
    setVisibleCount(ITEMS_PER_PAGE);
  }, []);

  const showMore = useCallback(() => {
    setVisibleCount((prev) => prev + ITEMS_PER_PAGE);
  }, []);

  const clearAllFilters = useCallback(() => {
    setQuery("");
    setActiveLetter(null);
    setActiveCategories([]);
    setSortAlphabetical(false);
    setRandomTerm(null);
    setVisibleCount(ITEMS_PER_PAGE);
  }, []);

  const filteredTerms = useMemo(() => {
    let terms = glossaryTerms;

    if (randomTerm) return [randomTerm];

    if (query.trim()) {
      const q = query.toLowerCase().trim();
      terms = terms.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.shortDefinition.toLowerCase().includes(q) ||
          t.usefulFor.some((u) => u.toLowerCase().includes(q)) ||
          t.categories.some((c) => c.toLowerCase().includes(q)) ||
          t.related.some((r) => r.toLowerCase().includes(q))
      );
    }

    if (initialTerm && query === initialTerm) {
      terms = terms.filter((term) => term.title === initialTerm);
    }

    if (activeLetter) {
      terms = terms.filter((t) => t.title.startsWith(activeLetter));
    }

    if (activeCategories.length > 0) {
      terms = terms.filter((t) =>
        activeCategories.some((cat) => t.categories.includes(cat))
      );
    }

    if (sortAlphabetical) {
      terms = [...terms].sort((a, b) => a.title.localeCompare(b.title, "ru"));
    }

    return terms;
  }, [
    initialTerm,
    query,
    activeLetter,
    activeCategories,
    sortAlphabetical,
    randomTerm,
  ]);

  const displayTerms = useMemo(
    () => (randomTerm ? filteredTerms : filteredTerms.slice(0, visibleCount)),
    [filteredTerms, visibleCount, randomTerm]
  );

  const hasActiveFilters =
    query.trim() ||
    activeLetter ||
    activeCategories.length > 0 ||
    sortAlphabetical ||
    randomTerm;

  return (
    <div className="glossary-interface">
      {/* Term of the day banner */}
      {showTermOfDay && (
        <div className="term-feature relative">
          <button
            onClick={() => {
              setShowTermOfDay(false);
              document.getElementById(searchId)?.focus({ preventScroll: true });
            }}
            className="absolute top-1 right-1 grid size-11 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            aria-label={hideLabel}
          >
            <X size={18} aria-hidden="true" />
          </button>
          <div className="flex items-start gap-3">
            <div className="term-icon hidden sm:flex">
              <Sparkles className="h-3.5 w-3.5 text-bauhaus-ochre" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1 pr-10">
                <span className="text-xs font-semibold uppercase tracking-wide text-bauhaus-ochre">
                  {t.termOfDay}
                </span>
              </div>
              <h2 lang="ru" className="term-title">
                {termOfDay.title}
              </h2>
              <p className="text-[15px] text-muted-foreground leading-relaxed">
                {termOfDay.shortDefinition}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Search - full width, 16px font */}
      <div className="mx-auto mb-4">
        <SearchField
          id={searchId}
          value={query}
          onChange={(value) => {
            setQuery(value);
            setRandomTerm(null);
            setVisibleCount(ITEMS_PER_PAGE);
          }}
          label={t.searchLabel}
          placeholder={t.searchLabel}
          clearLabel={clearLabel}
        />
      </div>

      <div
        className="glossary-alphabet mx-auto mb-4 pb-2"
        role="group"
        aria-label={t.alphabetFilter}
      >
        <label className="flex md:hidden items-center justify-between gap-3 text-sm">
          {t.alphabetFilter}
          <select
            className="bauhaus-native-select min-w-28"
            value={activeLetter ?? ""}
            onChange={(e) => filterByLetter(e.target.value || null)}
          >
            <option value="">{t.all}</option>
            {ALPHABET.map((letter) => (
              <option key={letter}>{letter}</option>
            ))}
          </select>
        </label>
        <div className="hidden md:flex gap-1">
          <button
            onClick={() => filterByLetter(null)}
            aria-pressed={!activeLetter}
            className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider border transition-colors shrink-0 min-h-[44px]"
          >
            {t.all}
          </button>
          {ALPHABET.map((letter) => (
            <button
              key={letter}
              onClick={() =>
                filterByLetter(activeLetter === letter ? null : letter)
              }
              aria-pressed={activeLetter === letter}
              className="min-w-[44px] min-h-[44px] text-[13px] font-bold border transition-colors shrink-0"
            >
              {letter}
            </button>
          ))}
        </div>
      </div>

      {/* Category filters - collapsible */}
      <div className="mx-auto mb-6">
        <div className="glossary-toolbar flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
            aria-controls={showFilters ? filtersId : undefined}
            className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider border transition-colors min-h-[44px] flex items-center gap-1.5"
          >
            <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
            {t.filtersLabel}
            {activeCategories.length > 0 && (
              <span className="ml-0.5 text-xs">
                ({activeCategories.length})
              </span>
            )}
            {showFilters ? (
              <ChevronUp className="h-3 w-3" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
          <button
            onClick={() => {
              setSortAlphabetical(!sortAlphabetical);
              setRandomTerm(null);
              setVisibleCount(ITEMS_PER_PAGE);
            }}
            aria-pressed={sortAlphabetical}
            className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider border transition-colors min-h-[44px]"
          >
            {t.sort}
          </button>
          <button
            onClick={handleRandomClick}
            className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider border border-bauhaus-ochre/30 text-bauhaus-ochre hover:bg-bauhaus-ochre/5 transition-colors flex items-center gap-1 min-h-[44px]"
          >
            <Shuffle className="h-2.5 w-2.5" aria-hidden="true" />
            {t.random}
          </button>
        </div>
        {showFilters && (
          <div
            className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-bauhaus-blue/10 animate-in fade-in slide-in-from-top-2 duration-200"
            role="group"
            id={filtersId}
            aria-label={t.categoryFilter}
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  toggleCategory(cat);
                  setRandomTerm(null);
                  setVisibleCount(ITEMS_PER_PAGE);
                }}
                aria-pressed={activeCategories.includes(cat)}
                className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider border transition-colors min-h-[44px]"
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Filter state info */}
      <div className="glossary-filter-state mx-auto mb-4 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {t.foundCount
            .replace("{found}", String(filteredTerms.length))
            .replace("{total}", String(glossaryTerms.length))}
        </p>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-xs font-semibold uppercase tracking-wide text-bauhaus-ochre no-underline flex items-center gap-1"
          >
            <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
            {t.resetFilters}
          </button>
        )}
      </div>

      {/* Empty state */}
      {filteredTerms.length === 0 && hasActiveFilters && (
        <div className="mx-auto text-center py-16">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border-2 border-bauhaus-blue/15 bg-bauhaus-blue/[0.03] mb-4">
            <Search className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">
            {t.nothingFound}
          </p>
          <p className="text-xs mt-1 text-muted-foreground">{t.tryChanging}</p>
        </div>
      )}

      {/* Terms cards - single column */}
      {filteredTerms.length > 0 && (
        <div id="terms" className="mx-auto">
          {randomTerm && (
            <p className="text-xs font-bold uppercase tracking-widest text-bauhaus-ochre mb-3">
              {t.randomTermLabel}
            </p>
          )}
          <div className="space-y-3">
            {displayTerms.map((item) => (
              <div key={item.title} className="bauhaus-card p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 lang="ru" className="term-title">
                    {query ? highlightText(item.title, query) : item.title}
                  </h2>
                </div>
                <div className="h-px w-10 bg-bauhaus-blue/15 my-2" />
                <p className="text-[15px] text-muted-foreground leading-relaxed">
                  {query
                    ? highlightText(item.shortDefinition, query)
                    : item.shortDefinition}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  {item.categories.map((cat) => (
                    <span
                      key={cat}
                      className="px-2 py-0.5 text-xs font-bold uppercase tracking-wider border border-bauhaus-blue/15 text-muted-foreground"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
                {/* Related terms - compact */}
                {item.related.length > 0 && (
                  <details className="group mt-2 pt-2 border-t border-bauhaus-blue/5">
                    <summary className="text-xs font-bold uppercase tracking-wider text-muted-foreground cursor-pointer list-none flex items-center gap-1 hover:text-foreground transition-colors">
                      <ChevronDown
                        className="h-3 w-3 transition-transform group-open:rotate-180 shrink-0"
                        aria-hidden="true"
                      />
                      {t.relatedLabel}
                      <span className="text-muted-foreground font-normal">
                        ({item.related.length})
                      </span>
                    </summary>
                    <div className="flex flex-wrap gap-1.5 mt-2 animate-in fade-in slide-in-from-top-1 duration-150">
                      {item.related.map((rel) => (
                        <span
                          key={rel}
                          className="text-xs text-muted-foreground border border-bauhaus-blue/10 px-1.5 py-0.5"
                        >
                          {rel}
                        </span>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            ))}
          </div>

          {/* Show more */}
          {!randomTerm && visibleCount < filteredTerms.length && (
            <div className="text-center mt-6">
              <button
                onClick={showMore}
                className="px-5 py-2 text-xs font-bold uppercase tracking-wider border-2 border-bauhaus-blue/20 text-bauhaus-blue hover:border-bauhaus-blue/40 hover:bg-bauhaus-blue/5 transition-colors"
              >
                {t.showMore}
                <span className="ml-1.5 text-muted-foreground">
                  ({filteredTerms.length - visibleCount})
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Collections - below results */}
      <div className="mx-auto mt-16 border-t-2 border-bauhaus-blue/10 pt-8">
        <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-wider mb-1 text-center text-bauhaus-blue">
          {t.collections}
        </h2>
        <p className="text-xs text-muted-foreground text-center mb-6">
          {t.collectionsDesc}
        </p>

        <div className="space-y-3">
          {glossaryCollections.map((collection) => {
            const isExpanded = expandedCollections.includes(collection.id);
            const colKey = collection.id.replace(/-([a-z])/g, (_, c) =>
              c.toUpperCase()
            );
            const colTitleKey =
              `col${colKey.charAt(0).toUpperCase()}${colKey.slice(1)}` as keyof GlossaryUITranslation;
            const colDescKey =
              `${colTitleKey}Desc` as keyof GlossaryUITranslation;
            const title = t[colTitleKey] as string;
            const description = t[colDescKey] as string;
            return (
              <div
                key={collection.id}
                className="bauhaus-card glossary-collection-card"
              >
                <button
                  onClick={() => toggleCollectionExpanded(collection.id)}
                  className="glossary-collection-trigger w-full min-w-0 flex items-center justify-between gap-3 text-left"
                  aria-expanded={isExpanded}
                >
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold uppercase tracking-wider">
                      {title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {description}
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronUp
                      className="h-4 w-4 text-muted-foreground shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <ChevronDown
                      className="h-4 w-4 text-muted-foreground shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <CollectionPanel>
                      <div className="glossary-collection-body pt-3 border-t border-bauhaus-blue/10">
                        <ul className="space-y-1">
                          {collection.terms.map((termTitle) => {
                            const term = glossaryTerms.find(
                              (t) => t.title === termTitle
                            );
                            return (
                              <li key={termTitle}>
                                <button
                                  onClick={() => {
                                    setQuery(termTitle);
                                    setActiveLetter(null);
                                    setActiveCategories([]);
                                    setRandomTerm(null);
                                    setVisibleCount(ITEMS_PER_PAGE);
                                    document.getElementById(searchId)?.focus();
                                  }}
                                  className="text-sm text-left text-muted-foreground hover:text-bauhaus-blue no-underline transition-colors"
                                >
                                  {termTitle}
                                </button>
                                {term && (
                                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                    {term.shortDefinition}
                                  </p>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </CollectionPanel>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
