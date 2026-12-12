"use client";

import { useState, useRef, useMemo, Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { AnimateOnScroll } from "@/components/animate-on-scroll";
import { BauhausCover } from "@/components/bauhaus-cover";
import { usePreference } from "./use-preference";
import { SearchField } from "./search-field";
import { RUBRICS } from "@/lib/rubric";
import type { NormalizedPost } from "@/lib/normalize";
import { X, List, LayoutGrid } from "lucide-react";
import { getTranslations } from "@/lib/i18n";

type FeedPost = Pick<NormalizedPost, "id" | "cleanTitle" | "excerpt" | "date" | "rubric" | "coverTitle"> & {dateLabel: string};

interface PostFeedProps {
  posts: FeedPost[];
  lang?: string;
}

function PostFeedInner({ posts, lang = "ru" }: PostFeedProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const t = getTranslations(lang);
  const activeRubric = searchParams.get("rubric") || "";
  const tabs = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") ?? "");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [view, setView] = usePreference("compactView", "false");
  const compactView = view === "true";

  useEffect(() => {
    const restoreQuery = () => {
      clearTimeout(timer.current);
      setSearchQuery(new URLSearchParams(location.search).get("q") ?? "");
    };
    window.addEventListener("popstate", restoreQuery);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("popstate", restoreQuery);
    };
  }, []);

  useEffect(() => {
    const row = tabs.current;
    const selected = row?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!row || !selected) return;
    const offset = selected.getBoundingClientRect().left - row.getBoundingClientRect().left;
    if (offset < 0 || offset + selected.offsetWidth > row.clientWidth) {
      row.scrollLeft += offset;
    }
  }, [activeRubric]);

  const q = searchQuery.trim().toLowerCase();
  const filteredPosts = useMemo(
    () =>
      posts.filter((post) => {
        if (activeRubric && post.rubric !== activeRubric) return false;
        if (q) {
          const title = post.cleanTitle.toLowerCase();
          const excerpt = post.excerpt.toLowerCase();
          if (!title.includes(q) && !excerpt.includes(q)) return false;
        }
        return true;
      }),
    [activeRubric, q, posts]
  );

  function queryString(value: string, rubric: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("q", value);
    else params.delete("q");
    if (rubric) params.set("rubric", rubric);
    else params.delete("rubric");
    return params.size ? `?${params}` : "";
  }

  function handleSearchChange(value: string) {
    setSearchQuery(value);
    clearTimeout(timer.current);
    const url = pathname + queryString(value, activeRubric);
    timer.current = setTimeout(() => {
      if (location.pathname === pathname) router.replace(url, { scroll: false });
    }, 250);
  }

  function handleRubricClick(rubric: string) {
    clearTimeout(timer.current);
    router.push(pathname + queryString(searchQuery, rubric), { scroll: false });
  }

  function handleReset() {
    clearTimeout(timer.current);
    setSearchQuery("");
    router.replace(pathname + queryString("", ""), { scroll: false });
    document.getElementById("publication-search")?.focus();
  }

  const filters = new URLSearchParams();
  if (searchQuery) filters.set("q", searchQuery);
  if (activeRubric) filters.set("rubric", activeRubric);
  const context = filters.size ? `?${filters}` : "";
  const rubrics = useMemo(() => RUBRICS.map((name) => ({
    rubric: name === "Все" ? "" : name,
    count: name === "Все" ? posts.length : posts.filter(post => post.rubric === name).length,
  })), [posts]);

  return (
    <>
      <div className="post-feed-heading flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-6">
        <h2 className="inline-flex items-center gap-2 text-base">
          <span className="sr-only">{t.publications.title}</span>
          <span
            role="status"
            aria-atomic="true"
            className="text-sm text-muted-foreground"
          >
            {t.publications.rubrics[activeRubric] ||
              activeRubric ||
              t.publications.all}{" "}
            · {filteredPosts.length}
          </span>
        </h2>
        <button
          onClick={() => setView(String(!compactView))}
          className="inline-flex min-h-11 items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors shadow-xs"
          aria-label={
            compactView ? t.publications.normalView : t.publications.compactView
          }
          
        >
          {compactView ? (
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <List className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {compactView
              ? t.publications.normalView
              : t.publications.compactView}
          </span>
        </button>
      </div>

      <div
        className="post-feed-tabs sticky top-[72px] z-20 bg-background/95 backdrop-blur-md -mx-4 px-4 py-3 border-b border-border/60 mb-6"
        role="group"
        aria-label={t.publications.rubric}
      >
        <div className="relative">
          <div ref={tabs} className="flex gap-2 overflow-x-auto md:flex-wrap md:overflow-visible snap-x py-1 scrollbar-none">
            {rubrics.map(({ rubric, count }) => {
              const label = rubric ? t.publications.rubrics[rubric] || rubric : t.publications.all;
              return (
                <button
                  key={rubric}
                  onClick={() => handleRubricClick(rubric)}
                  aria-pressed={activeRubric === rubric}
                  className="shrink-0 snap-start px-3 py-2 text-sm transition-colors"
                >
                  {label}
                  <span className="ml-1.5 text-xs">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mb-6">
        <SearchField
          id="publication-search"
          value={searchQuery}
          onChange={handleSearchChange}
          label={t.publications.search}
          placeholder={t.publications.search}
          clearLabel={t.publications.clear}
        />
      </div>

      {activeRubric && filteredPosts.length > 0 && (
        <div className="post-feed-active-filter flex flex-wrap items-center gap-2 mb-6">
          <span className="text-sm text-muted-foreground">
            {t.publications.section}{" "}
            <strong>
              {t.publications.rubrics[activeRubric] || activeRubric}
            </strong>
          </span>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold uppercase tracking-wider border border-bauhaus-blue/30 text-bauhaus-blue hover:bg-bauhaus-blue/5 transition-colors min-h-[44px]"
          >
            <X className="h-3 w-3" />
            {t.publications.reset}
          </button>
        </div>
      )}

      {filteredPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div
            className="mb-3 h-12 w-12 rounded-full border-2 border-bauhaus-blue/20 flex items-center justify-center"
            aria-hidden="true"
          >
            <span
              className="text-2xl font-bold text-muted-foreground"
              aria-hidden="true"
            >
              Ψ
            </span>
          </div>
          <p role="status" className="text-muted-foreground text-lg">
            {t.publications.noPosts}
          </p>
          <button
            onClick={handleReset}
            className="mt-5 min-h-11 inline-flex items-center gap-2 rounded-lg bg-primary px-5 text-primary-foreground"
          >
            <X size={16} aria-hidden="true" /> {t.publications.reset}
          </button>
        </div>
      ) : compactView ? (
        <div className="space-y-2">
          {filteredPosts.map((post) => (
            <CompactPostCard
              context={context}
              key={post.id}
              post={post}
              t={t}
              lang={lang}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[clamp(16px,2vw,24px)]">
          {filteredPosts.map((post, index) => (
            <PostCard
              key={post.id}
              post={post}
              index={index}
              context={context}
              t={t}
              lang={lang}
            />
          ))}
        </div>
      )}
    </>
  );
}

interface PostCardProps extends CompactPostCardProps {
  index: number;
}

function PostCard({ post, index, context, t, lang }: PostCardProps) {
  return (
    <AnimateOnScroll delay={Math.min(index * 30, 180)} direction="up">
      <Link
        prefetch={context ? false : null}
        href={`/${lang}/posts/${post.id}${context}`}
        className="block h-full no-underline"
        aria-label={`${t.post.ariaRead}: ${post.cleanTitle}`}
      >
        <article className="group rounded-xl border border-border/80 bg-card overflow-hidden shadow-xs hover:shadow-md hover:border-primary/40 hover:-translate-y-0.5 transition-all duration-300 h-full flex flex-col cursor-pointer relative active:scale-[0.99]">
          <div className="relative w-full aspect-video md:aspect-[16/10] bg-muted/40 overflow-hidden">
            <BauhausCover
              cleanTitle={post.cleanTitle}
              rubric={post.rubric}
              coverTitle={post.coverTitle}
            />
          </div>

          <div className="p-4 sm:p-5 flex flex-col flex-1">
            {post.rubric && (
              <span className="post-rubric inline-block px-2.5 py-0.5 text-xs font-semibold rounded-md border mb-2.5 self-start">
                {t.publications.rubrics[post.rubric] || post.rubric}
              </span>
            )}

            <h3 className="text-base sm:text-lg font-bold leading-snug mb-2 text-foreground group-hover:text-primary transition-colors duration-200">
              {post.cleanTitle}
            </h3>

            {post.excerpt && (
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-3 flex-1">
                {post.excerpt}
              </p>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-border/60 mt-auto text-xs">
              <time className="text-muted-foreground" dateTime={post.date}>
                {post.dateLabel}
              </time>

              <span className="inline-flex items-center gap-1 font-semibold text-primary group-hover:underline">
                {t.post.read} →
              </span>
            </div>
          </div>
        </article>
      </Link>
    </AnimateOnScroll>
  );
}

interface CompactPostCardProps {
  context: string;
  post: FeedPost;
  t: ReturnType<typeof getTranslations>;
  lang: string;
}

function CompactPostCard({ post, t, lang, context }: CompactPostCardProps) {
  return (
    <Link
      prefetch={context ? false : null}
        href={`/${lang}/posts/${post.id}${context}`}
      className="block no-underline"
      aria-label={`${t.post.ariaRead}: ${post.cleanTitle}`}
    >
      <div className="compact-post-card group rounded-xl border border-border/70 bg-card hover:border-primary/40 hover:bg-muted/30 transition-all duration-200 px-4 py-3 flex items-center gap-4 min-h-[56px] shadow-xs">
        {post.rubric && (
          <span className="post-rubric text-xs font-semibold rounded-md px-2 py-0.5 border shrink-0 hidden sm:inline-block">
            {t.publications.rubrics[post.rubric] || post.rubric}
          </span>
        )}
        <h3 className="text-sm sm:text-base font-semibold leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-1 flex-1 min-w-0">
          {post.cleanTitle}
        </h3>
        <time
          className="text-xs text-muted-foreground shrink-0 hidden sm:block"
          dateTime={post.date}
        >
          {post.dateLabel}
        </time>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary shrink-0">
          {t.post.read} →
        </span>
      </div>
    </Link>
  );
}

function PostFeedSkeleton() {
  return (
    <>
      <div className="flex items-center gap-4 mb-8">
        <div
          className="bauhaus-angle-full relative w-10 h-10 hidden md:block flex-shrink-0"
          aria-hidden="true"
        >
          <div className="angle-tl" />
          <div className="angle-bl" />
          <div className="angle-tr" />
          <div className="angle-br" />
        </div>
        <div className="h-8 w-48 animate-pulse bg-bauhaus-blue/10" />
        <div className="flex-1 h-1 bg-bauhaus-blue/20" aria-hidden="true" />
      </div>
      <div className="flex gap-2 mb-6 overflow-x-auto -mx-4 px-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-11 w-28 animate-pulse bg-bauhaus-blue/10 flex-shrink-0"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[clamp(16px,2vw,24px)]">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="border-2 border-bauhaus-blue/10 p-0">
            <div className="aspect-video md:aspect-[4/3] animate-pulse bg-bauhaus-blue/5" />
            <div className="p-4 space-y-3">
              <div className="h-3 w-16 animate-pulse bg-bauhaus-blue/10" />
              <div className="h-5 w-full animate-pulse bg-bauhaus-blue/10" />
              <div className="h-5 w-3/4 animate-pulse bg-bauhaus-blue/10" />
              <div className="h-4 w-full animate-pulse bg-bauhaus-blue/5" />
              <div className="h-4 w-2/3 animate-pulse bg-bauhaus-blue/5" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function PostFeed(props: PostFeedProps) {
  return (
    <Suspense fallback={<PostFeedSkeleton />}>
      <PostFeedInner {...props} />
    </Suspense>
  );
}
